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
        if (process.argv.includes('--list')) return;
        this.capture = config.updateSnapshots === 'all' || config.updateSnapshots === 'changed';
        const withTests = new Set(suite.allTests().map((t) => t.parent.project()?.name));
        const env = process.env.BASELINE_ENV === 'aws' ? 'aws' : 'onprem';
        let commit = '';
        try { commit = execSync('git rev-parse --short HEAD', { cwd: this.root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { }
        for (const project of config.projects) {
            const m = /^baseline-(medical|dental|vision)(-phone)?$/.exec(project.name);
            if (!m || !withTests.has(project.name)) continue;
            const site = m[1];
            if (this.sites.has(site)) continue; // desktop and phone share one capture and one comparison
            const names = [`baseline-${site}`, `baseline-${site}-phone`];
            const expected = suite.allTests().filter((t) => names.includes(t.parent.project()?.name)).length;
            const bothSizes = names.every((n) => withTests.has(n));
            const entry = { site, env, expected, bothSizes, baseUrl: project.use && project.use.baseURL, folder: process.env[`BASELINE_FOLDER_${site.toUpperCase()}`], results: new Map() };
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
        const m = project && /^baseline-(medical|dental|vision)(-phone)?$/.exec(project.name);
        const phone = !!(m && m[2]);
        const entry = m && this.sites.get(m[1]);
        if (!entry || !entry.started) return;
        if (this.capture) {
            entry.results.set(test.id, { status: result.status });
            return;
        }
        const images = [];
        const prefix = `${String(entry.results.size + 1).padStart(3, '0')}-`;
        for (const a of result.attachments) {
            if (!a.path || !IMAGE_NAME.test(a.name) || !fs.existsSync(a.path)) continue;
            const name = phone ? `phone-${a.name}` : a.name;
            const file = `${prefix}${name.replace(/[^\w.\-]+/g, '_')}`;
            const dest = path.join(db.comparisonDir(this.root, entry.site, entry.compareFolder), file);
            try { fs.copyFileSync(a.path, dest); images.push({ name, relPath: path.relative(db.baselinesDir(this.root), dest) }); } catch { }
        }
        const notes = test.annotations.filter((a) => a.type === 'mismatch' || a.type === 'defect-candidate' || a.type === 'warning').map((a) => `${a.type}: ${a.description}`).join('\n');
        const error = (result.errors || []).map((e) => (e.message || '').replace(/\u001b\[[0-9;]*m/g, '').split('\n').filter((l) => !/^\s*$|^expect\(|^\s*[-+] (Expected|Received)\s|Array \[|^\s*\]$/.test(l)).slice(0, 10).join('\n')).join('\n---\n');
        entry.results.set(test.id, { title: test.title, device: phone ? 'phone' : 'desktop', status: result.status === 'passed' && result.retry ? 'flaky' : result.status, durationMs: result.duration, error, notes, images });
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
                        db.deleteComparison(d, this.root, entry.site, entry.started.folder);
                    } else {
                        const results = [...entry.results.values()];
                        // Only a run of every test, finished without being stopped, can support a sign-off.
                        const full = process.env.BASELINE_FULL === '1' && entry.bothSizes && results.length === entry.expected && !results.some((r) => r.status === 'interrupted');
                        db.finishComparison(d, this.root, entry.started, results, full);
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
