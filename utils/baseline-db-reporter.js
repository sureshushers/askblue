// Playwright reporter that records baseline captures and post-migration comparisons in baselines/baselines.db.
// It does nothing for runs that contain no baseline-* project, so it is safe in the default reporter list.
//
//  - capture run (updateSnapshots on): one `captures` row per site, folder seeded from the previous capture, indexed at the end
//  - compare run: one `comparisons` row per site pointing at the capture it used, a row per test, and copies of the
//    expected/actual/diff images (Playwright wipes test-results/ on the next run, these stay)
//
// Runs in the main Playwright process only, so the workers never write to the database.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const db = require('./baseline-db');

const IMAGE_NAME = /\.png$/i;

class BaselineDbReporter {
    onBegin(config, suite) {
        this.root = config.rootDir;
        this.sites = new Map();
        this.errors = [];
        if (process.argv.includes('--list')) return; // listing tests (the dashboard does this) is not a run
        this.capture = config.updateSnapshots === 'all' || config.updateSnapshots === 'changed';
        const withTests = new Set(suite.allTests().map((t) => t.parent.project()?.name));
        const env = process.env.BASELINE_ENV === 'aws' ? 'aws' : 'onprem';
        let commit = '';
        try { commit = execSync('git rev-parse --short HEAD', { cwd: this.root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { /* not a git checkout */ }
        for (const project of config.projects) {
            const m = /^baseline-(medical|dental|vision)$/.exec(project.name);
            if (!m || !withTests.has(project.name)) continue;
            const site = m[1];
            const entry = { site, env, baseUrl: project.use && project.use.baseURL, folder: process.env[`BASELINE_FOLDER_${site.toUpperCase()}`], results: new Map() };
            try {
                db.withDb(this.root, (d) => {
                    if (this.capture) {
                        entry.started = db.startCapture(d, this.root, { site, folder: entry.folder, environment: env, baseUrl: entry.baseUrl, label: process.env.BASELINE_LABEL, commit });
                    } else {
                        const baseline = db.getCapture(d, site, entry.folder);
                        entry.compareFolder = db.stamp();
                        entry.compareFolder = db.uniqueFolder(path.join(db.baselinesDir(this.root), 'comparisons', `baseline-${site}`), entry.compareFolder);
                        entry.started = db.startComparison(d, this.root, { site, folder: entry.compareFolder, environment: env, baseUrl: entry.baseUrl, baselineCaptureId: baseline && baseline.id });
                    }
                });
            } catch (e) { this.errors.push(`${site}: ${e.message}`); }
            this.sites.set(site, entry);
        }
    }

    onTestEnd(test, result) {
        const project = test.parent.project();
        const m = project && /^baseline-(medical|dental|vision)$/.exec(project.name);
        const entry = m && this.sites.get(m[1]);
        if (!entry || !entry.started) return;
        if (this.capture) {
            // Capture run: Playwright attaches the image it just wrote as both "expected" and "actual", and the report would show
            // that as an "Image mismatch" of two identical pictures. Nothing is compared in a capture, so drop them. This runs before
            // the HTML/JSON reporters read the results (list this reporter first), which build their output from these objects.
            const own = result.attachments.filter((a) => !/-(expected|actual|diff)\.png$/.test(a.name));
            result.attachments.splice(0, result.attachments.length, ...own);
            entry.results.set(test.id, { status: result.status });
            return;
        }
        // A retry replaces the earlier attempt of the same test.
        const images = [];
        const prefix = `${String(entry.results.size + 1).padStart(3, '0')}-`;
        for (const a of result.attachments) {
            if (!a.path || !IMAGE_NAME.test(a.name) || !fs.existsSync(a.path)) continue;
            const file = `${prefix}${a.name.replace(/[^\w.\-]+/g, '_')}`;
            const dest = path.join(db.comparisonDir(this.root, entry.site, entry.compareFolder), file);
            try { fs.copyFileSync(a.path, dest); images.push({ name: a.name, relPath: path.relative(db.baselinesDir(this.root), dest) }); } catch { /* keep going without this image */ }
        }
        const notes = test.annotations.filter((a) => a.type === 'mismatch' || a.type === 'defect-candidate' || a.type === 'warning').map((a) => `${a.type}: ${a.description}`).join('\n');
        const error = (result.errors || []).map((e) => (e.message || '').replace(/\u001b\[[0-9;]*m/g, '').split('\n').slice(0, 6).join('\n')).join('\n---\n');
        entry.results.set(test.id, { title: test.title, status: result.status === 'passed' && result.retry ? 'flaky' : result.status, durationMs: result.duration, error, notes, images });
    }

    onEnd() {
        for (const entry of this.sites.values()) {
            if (!entry.started) continue;
            try {
                db.withDb(this.root, (d) => {
                    if (this.capture) {
                        const failed = [...(entry.results.values())].some((r) => r.status === 'failed');
                        const out = db.finishCapture(d, this.root, entry.started, 'complete');
                        console.log(out.kept
                            ? `\nBaseline capture saved: baseline-${entry.site} ${entry.started.row.folder} (${out.count} screenshots, ${out.fresh} newly taken)${failed ? ' - some tests failed' : ''}`
                            : `\nBaseline capture for ${entry.site} took no new screenshots, so nothing was saved.`);
                    } else if (!entry.results.size) {
                        db.deleteComparison(d, this.root, entry.site, entry.started.folder); // nothing ran (e.g. everything filtered out)
                    } else {
                        db.finishComparison(d, this.root, entry.started, [...entry.results.values()]);
                        console.log(`\nComparison recorded: baseline-${entry.site} ${entry.started.folder} against capture ${entry.folder}`);
                    }
                });
            } catch (e) { this.errors.push(`${entry.site}: ${e.message}`); }
        }
        if (this.errors.length) console.error(`\nBaseline database: ${this.errors.join('; ')}`);
    }

    printsToStdio() { return false; }
}

module.exports = BaselineDbReporter;
