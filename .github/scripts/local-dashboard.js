#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const http = require('http');
const tls = require('tls');
const { spawn, spawnSync, execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const SITE = path.join(ROOT, '.dashboard');
const WORK = path.join(SITE, '.work');
const PORT = Number(process.env.PORT) || 4173;
const SCRIPTS = __dirname;
const bdb = require(path.join(ROOT, 'utils', 'baseline-db.js'));

const REGRESSION_PROJECTS = ['medical', 'dental', 'vision'];
const BASELINE_PROJECTS = REGRESSION_PROJECTS.map((p) => `baseline-${p}`);
const PROJECTS = [...REGRESSION_PROJECTS, ...BASELINE_PROJECTS];
const BASELINE_ENVS = ['onprem', 'aws'];
const TAG_PATTERN = /^@[A-Za-z0-9_-]+$/;
const LOCATION_PATTERN = /^(?:(?:medical|dental|vision)|baseline\/(?:medical|dental|vision))\/[A-Za-z0-9_.-]+\.spec\.ts(:\d+)?$/;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PLAYWRIGHT_CLI = path.join(ROOT, 'node_modules', '@playwright', 'test', 'cli.js');
if (!fs.existsSync(PLAYWRIGHT_CLI)) {
    console.error('Playwright is not installed here. Run "npm install" (and "npx playwright install") first.');
    process.exit(1);
}

let current = null;
let activeChild = null;
let killTimer = null;
let lastRun = null;

// Windows terminals get "ok" and "x" instead of the tick and cross, and paths with backslashes.
const RESULT_LINE = /^\s*(✓|✘|ok|x|-|°)\s+\d+\s+\[([\w-]+)\]\s+›\s+tests[\\/](\S+?):(\d+):\d+\s+›\s+(.*?)(?:\s+\(retry #\d+\))?(?:\s+\([\d.]+(?:ms|s|m|h)\))?$/;
const RESULT_STATUS = { '✓': 'passed', '✘': 'failed', ok: 'passed', x: 'failed', '-': 'skipped', '°': 'flaky' };

function recordResult(line) {
    const m = RESULT_LINE.exec(line.trimEnd());
    if (!m) return;
    const [, mark, plan, file, lineNo, titlePath] = m;
    const title = titlePath.split(' › ').pop().replace(/(\s+@[A-Za-z0-9_-]+)+$/, '');
    current.results[`${plan}|${file.replace(/\\/g, '/')}:${lineNo}|${title}`] = RESULT_STATUS[mark];
}

function buildIndex(runDir = '', statsFile = '', runType = '', runName = '', captureRef = '', stage = '', full = '') {
    const sha = (() => { try { return execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim(); } catch { return ''; } })();
    spawnSync(process.execPath, [path.join(SCRIPTS, 'build-pages-index.js'), SITE, runDir, sha, 'local', '', statsFile, runType, runName, captureRef, stage, full], { stdio: 'inherit' });
}

function buildCatalog() {
    console.log('Listing tests…');
    const list = spawnSync(process.execPath, [PLAYWRIGHT_CLI, 'test', '--list', '--reporter=json'], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, PW_BASELINE_PROJECTS: '1' } });
    if (list.error || !list.stdout) {
        console.error('Could not list the tests:', list.error ? list.error.message : `exit ${list.status}`);
        if (list.stderr) console.error(list.stderr.toString());
        process.exit(1);
    }
    const listFile = path.join(WORK, 'test-list.json');
    fs.writeFileSync(listFile, list.stdout);
    spawnSync(process.execPath, [path.join(SCRIPTS, 'build-test-catalog.js'), listFile, path.join(SITE, 'test-catalog.json')], { stdio: 'inherit' });
}

function playwrightArgs({ project, testFilter, location, title, device, env, updateSnapshots, headed, capture, label, wizard, stage = 'prod' }) {
    const args = [PLAYWRIGHT_CLI, 'test', `--reporter=${project && project.startsWith('baseline-') ? './utils/baseline-db-reporter.js,' : ''}list,html,json,./utils/collapse-steps-reporter.js`];
    if (project) {
        if (!PROJECTS.includes(project)) return { error: `project must be one of ${PROJECTS.join(', ')}.` };
        // Each migration tool has a desktop and a phone project, run separately.
        if (device !== undefined && !['desktop', 'phone'].includes(device)) return { error: 'device must be desktop or phone.' };
        if (!project.startsWith('baseline-')) args.push(`--project=${project}`);
        else {
            args.push(`--project=${project}${device === 'phone' ? '-phone' : ''}`);
        }
    } else {
        REGRESSION_PROJECTS.forEach((p) => args.push(`--project=${p}`));
    }
    const baseline = !!project && project.startsWith('baseline-');
    const size = device || 'desktop';
    if (!STAGES.includes(stage)) return { error: `stage must be one of ${STAGES.join(', ')}.` };
    if (baseline) {
        const site = project.slice('baseline-'.length), which = env === 'aws' ? 'aws' : 'onprem';
        if (!process.env[`PLAYWRIGHT_${site.toUpperCase()}_BASE_URL`] && !readEnvs(stage)[site][which]) return { error: `No ${STAGE_NAMES[stage]} ${which === 'aws' ? 'AWS' : 'On-Prem'} URL is configured for ${site}. Add it under Environment URLs first.` };
    }
    if (env !== undefined && !BASELINE_ENVS.includes(env)) return { error: `env must be one of ${BASELINE_ENVS.join(', ')}.` };
    if (wizard === true && baseline && !updateSnapshots && env === 'aws' && !wizardGateOpen(project.slice('baseline-'.length), stage, size)) return { error: `Mark the ${project.slice('baseline-'.length)} ${STAGE_NAMES[stage]} migration complete under AWS Migration Tests before running post validation.` };
    if (wizard === true && baseline && !updateSnapshots && env === 'aws' && prodLocked(project.slice('baseline-'.length), stage, size)) return { error: 'Production validation is locked until staging is signed off. Sign off staging, or record an override.' };
    if (baseline && !updateSnapshots) {
        const site = project.slice('baseline-'.length);
        const found = bdb.withDb(ROOT, (d) => (capture ? bdb.getCapture(d, site, capture) : bdb.latestCapture(d, site, 'onprem', stage, size)));
        if (capture && !bdb.FOLDER_PATTERN.test(capture)) return { error: 'capture must look like 20261215-103000.' };
        if (!found || found.stage !== stage || found.device !== size) return { error: capture ? `There is no ${STAGE_NAMES[stage]} ${site} capture "${capture}".` : `No ${STAGE_NAMES[stage]} baseline has been captured for ${site} yet. Capture it first in step 1 of AWS Migration Tests.` };
    }
    if (baseline && updateSnapshots && !(typeof label === 'string' && label.trim())) return { error: 'Give the baseline run a name.' };
    if (label !== undefined && (typeof label !== 'string' || label.length > bdb.MAX_LABEL || /[\r\n]/.test(label))) return { error: `label must be a single line of at most ${bdb.MAX_LABEL} characters.` };
    if (updateSnapshots) {
        if (!baseline) return { error: 'Capturing a baseline needs a baseline project.' };
        if (env !== 'onprem') return { error: 'The baseline is captured from On-Prem only; AWS runs compare against it.' };
        args.push('--update-snapshots=all');
    }
    if (location) {
        if (!LOCATION_PATTERN.test(location)) return { error: 'location must look like medical/some.spec.ts:12.' };
        args.push(`tests/${location}`);
    }
    if (testFilter) {
        if (!TAG_PATTERN.test(testFilter)) return { error: 'testFilter must look like @SomeTag.' };
        args.push('--grep', testFilter);
    }
    if (title) {
        if (typeof title !== 'string' || title.length > 200 || /[\r\n]/.test(title)) return { error: 'title must be a single line of at most 200 characters.' };
        args.push('--grep', escapeRegex(title));
    }
    if (headed !== undefined && typeof headed !== 'boolean') return { error: 'headed must be true or false.' };
    if (headed) args.push('--headed', '--workers=1');
    else if (baseline && stage === 'prod') args.push('--workers=1'); // keep the load on the live site low
    else if (readSettings().workers) args.push(`--workers=${readSettings().workers}`);
    const full = baseline && !updateSnapshots && !testFilter && !location && !title;
    return { args, baselineEnv: baseline ? (env || 'onprem') : undefined, stage: baseline ? stage : undefined, full };
}

const SETTINGS_FILE = path.join(SITE, 'settings.json');
const MAX_WORKERS = 16;
const cpuCount = require('os').cpus().length;

// Phone sizes from the list in Chrome's device toolbar. All are narrow enough to get the phone layout.
const MOBILE_SCREENS = [
    ['375x667', 'iPhone SE'], ['414x896', 'iPhone XR'], ['390x844', 'iPhone 12 Pro'], ['430x932', 'iPhone 14 Pro Max'],
    ['412x915', 'Pixel 7'], ['360x740', 'Samsung Galaxy S8+'],
];

function readSettings() {
    let saved = {};
    try { saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')); } catch { }
    const w = Number(saved.workers);
    const mobileScreen = MOBILE_SCREENS.some(([id]) => id === saved.mobileScreen) ? saved.mobileScreen : bdb.DEFAULT_MOBILE_SCREEN;
    return { workers: Number.isInteger(w) && w >= 1 && w <= MAX_WORKERS ? w : null, showBrowser: saved.showBrowser === true, mobileScreen };
}

function settingsView() {
    return { ...readSettings(), screens: MOBILE_SCREENS, cpus: cpuCount, defaultWorkers: Math.max(1, Math.floor(cpuCount / 2)) };
}

function saveSettings(body) {
    const raw = body && body.workers;
    const workers = raw === null || raw === '' || raw === undefined ? null : Number(raw);
    if (workers !== null && (!Number.isInteger(workers) || workers < 1 || workers > MAX_WORKERS)) return { status: 400, body: { error: `Workers must be a whole number from 1 to ${MAX_WORKERS}, or blank for the default.` } };
    if (body.showBrowser !== undefined && typeof body.showBrowser !== 'boolean') return { status: 400, body: { error: 'showBrowser must be true or false.' } };
    const showBrowser = body.showBrowser === undefined ? readSettings().showBrowser : body.showBrowser;
    const mobileScreen = body.mobileScreen === undefined ? readSettings().mobileScreen : body.mobileScreen;
    if (!MOBILE_SCREENS.some(([id]) => id === mobileScreen)) return { status: 400, body: { error: 'Choose a mobile screen size from the list.' } };
    fs.mkdirSync(SITE, { recursive: true });
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ workers, showBrowser, mobileScreen }, null, 2) + '\n');
    return { status: 200, body: settingsView() };
}

const ENV_FILE = path.join(ROOT, 'baseline', 'environments.json');
const SITE_DEFAULTS = { medical: 'https://askblue.fepblue.org/', dental: 'https://askblue.bcbsfepdental.com/', vision: 'https://askblue.bcbsfepvision.com/' };

const STAGES = ['staging', 'prod'];
const STAGE_NAMES = { staging: 'staging', prod: 'Production' };

function readSavedEnvs() {
    let saved = {};
    try { saved = JSON.parse(fs.readFileSync(ENV_FILE, 'utf8')); } catch { }
    // A file written before stages existed has the tools at the top level; those URLs are Production.
    return saved.staging || saved.prod ? saved : { prod: saved };
}

function readEnvs(stage = 'prod') {
    const saved = readSavedEnvs()[stage] || {};
    const out = {};
    for (const s of REGRESSION_PROJECTS) out[s] = { onprem: (saved[s] && saved[s].onprem) || (stage === 'prod' ? SITE_DEFAULTS[s] : ''), aws: (saved[s] && saved[s].aws) || '' };
    return out;
}

const allEnvs = () => ({ staging: readEnvs('staging'), prod: readEnvs('prod') });

function cleanUrl(value) {
    const v = String(value == null ? '' : value).trim();
    if (!v) return { url: '' };
    let u;
    try { u = new URL(v); } catch { return { error: `"${v.slice(0, 80)}" is not a valid URL.` }; }
    if (!/^https?:$/.test(u.protocol)) return { error: `"${v.slice(0, 80)}" must start with http:// or https://.` };
    if (u.username || u.password) return { error: 'URLs must not contain a username or password.' };
    if (u.search || u.hash) return { error: 'URLs must not contain a query string or fragment.' };
    return { url: u.origin + (u.pathname.endsWith('/') ? u.pathname : u.pathname + '/') };
}

function saveEnvs(body) {
    const out = {};
    for (const stage of STAGES) {
        out[stage] = {};
        for (const s of REGRESSION_PROJECTS) {
            out[stage][s] = {};
            for (const e of BASELINE_ENVS) {
                const r = cleanUrl(body && body[stage] && body[stage][s] && body[stage][s][e]);
                if (r.error) return { status: 400, body: { error: `${STAGE_NAMES[stage]} ${s} ${e === 'aws' ? 'AWS' : 'On-Prem'}: ${r.error}` } };
                if (r.url) out[stage][s][e] = r.url;
            }
            if (stage === 'prod' && !out[stage][s].onprem) return { status: 400, body: { error: `${s}: the Production On-Prem URL is required.` } };
        }
    }
    fs.mkdirSync(path.dirname(ENV_FILE), { recursive: true });
    fs.writeFileSync(ENV_FILE, JSON.stringify(out, null, 2) + '\n');
    return { status: 200, body: allEnvs() };
}

// Errors that only say this computer's Node does not know who issued the certificate, as happens behind a
// company proxy such as Zscaler. The tests ignore certificate errors, so the check reports these as a warning.
const UNTRUSTED_ISSUER = ['UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'UNABLE_TO_GET_ISSUER_CERT', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'SELF_SIGNED_CERT_IN_CHAIN'];

// GET without rejecting an unknown issuer. A wrong host name or an expired certificate still fails.
function getUnverified(url, hops = 0) {
    return new Promise((resolve, reject) => {
        const u = new URL(url), secure = u.protocol === 'https:';
        const req = require(secure ? 'https' : 'http').get(u, { agent: false, rejectUnauthorized: false, signal: AbortSignal.timeout(10000) }, (res) => {
            const fail = (code) => reject(Object.assign(new Error(code), { cause: { code } }));
            const problem = secure && res.socket.authorizationError;
            if (problem) {
                const cert = res.socket.getPeerCertificate();
                if (!UNTRUSTED_ISSUER.includes(String(problem))) fail(String(problem));
                else if (tls.checkServerIdentity(u.hostname, cert)) fail('ERR_TLS_CERT_ALTNAME_INVALID');
                else if (Date.parse(cert.valid_to) < Date.now()) fail('CERT_HAS_EXPIRED');
            }
            res.destroy();
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && hops < 10) return resolve(getUnverified(new URL(res.headers.location, u).href, hops + 1));
            resolve({ status: res.statusCode, ok: res.statusCode >= 200 && res.statusCode < 300, url: u.href });
        });
        req.on('error', reject);
    });
}

async function checkUrl(value) {
    const r = cleanUrl(value);
    if (r.error || !r.url) return { status: 400, body: { error: r.error || 'Enter a URL first.' } };
    const code = (err) => String((err && err.cause && err.cause.code) || (err && err.code) || (err && err.name) || err).slice(0, 80);
    const answer = (res, certWarning) => ({ status: 200, body: { ok: res.ok, httpStatus: res.status, host: new URL(res.url).host, certWarning } });
    try {
        return answer(await fetch(r.url, { redirect: 'follow', signal: AbortSignal.timeout(10000) }));
    } catch (err) {
        if (!UNTRUSTED_ISSUER.includes(code(err))) return { status: 200, body: { ok: false, error: code(err) } };
        try { return answer(await getUnverified(r.url), code(err)); }
        catch (again) { return { status: 200, body: { ok: false, error: code(again) } }; }
    }
}

const WIZARD_SCHEMA = `
CREATE TABLE IF NOT EXISTS migrations (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    site           TEXT NOT NULL,
    confirmed_at   TEXT NOT NULL,
    confirmed_by   TEXT NOT NULL,
    signed_off_at  TEXT,
    signed_off_by  TEXT,
    notes          TEXT,
    run_dir        TEXT,
    capture_folder TEXT
);
CREATE INDEX IF NOT EXISTS migrations_site ON migrations (site, id);
CREATE TABLE IF NOT EXISTS overrides (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    site       TEXT NOT NULL,
    reason     TEXT NOT NULL,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL
);
`;

function withWizardDb(fn) {
    return bdb.withDb(ROOT, (d) => {
        d.exec(WIZARD_SCHEMA);
        bdb.addColumn(d, 'migrations', 'stage', "TEXT NOT NULL DEFAULT 'prod'");
        bdb.addColumn(d, 'migrations', 'device', "TEXT NOT NULL DEFAULT 'desktop'");
        bdb.addColumn(d, 'overrides', 'device', "TEXT NOT NULL DEFAULT 'desktop'");
        return fn(d);
    });
}

const DEVICES = ['desktop', 'phone'];

function readWizardState(stage, device = 'desktop') {
    const out = {};
    for (const s of REGRESSION_PROJECTS) out[s] = { migrationConfirmed: null, signOff: null, override: null };
    withWizardDb((d) => {
        for (const s of REGRESSION_PROJECTS) {
            const o = d.prepare('SELECT * FROM overrides WHERE site = ? AND device = ? ORDER BY id DESC LIMIT 1').get(s, device);
            if (o && stage === 'prod') out[s].override = { at: o.created_at, by: o.created_by, reason: o.reason };
            const r = d.prepare('SELECT * FROM migrations WHERE site = ? AND stage = ? AND device = ? ORDER BY id DESC LIMIT 1').get(s, stage, device);
            if (!r) continue;
            out[s].migrationConfirmed = { at: r.confirmed_at, by: r.confirmed_by };
            if (r.signed_off_at) out[s].signOff = { at: r.signed_off_at, by: r.signed_off_by, notes: r.notes || '', runId: r.run_dir, captureId: r.capture_folder };
        }
    });
    return out;
}

// Production validation and sign-off wait for the staging sign-off, unless someone has recorded why not.
function prodLocked(site, stage, device = 'desktop') {
    return stage === 'prod' && !readWizardState('staging', device)[site].signOff && !readWizardState('prod', device)[site].override;
}

function lastValidationRun(site, stage, device = 'desktop') {
    const root = path.join(SITE, 'runs');
    if (!fs.existsSync(root)) return null;
    const dirs = fs.readdirSync(root).filter((d) => /^\d+-\d{8}-\d{6}$/.test(d)).sort((a, b) => parseInt(b, 10) - parseInt(a, 10));
    for (const dir of dirs) {
        try {
            const meta = JSON.parse(fs.readFileSync(path.join(root, dir, 'meta.json'), 'utf8'));
            if (meta.runType === 'post-validation' && (meta.stage || 'prod') === stage && (meta.device || 'desktop') === device && meta.full && meta.projects && meta.projects[`baseline-${site}`]) return { dir, timestamp: meta.timestamp, status: meta.status, name: meta.name || '' };
        } catch { }
    }
    return null;
}

function latestAwsComparison(site, stage, device = 'desktop', allScreens) {
    return bdb.withDb(ROOT, (d) => {
        const row = bdb.listComparisons(d, site).find((c) => c.environment === 'aws' && c.stage === stage && c.device === device && c.full_run && c.status !== 'running');
        if (!row) return null;
        const cap = row.baseline_capture_id ? d.prepare('SELECT folder, label, captured_at, shot_count, screen FROM captures WHERE id = ?').get(row.baseline_capture_id) : null;
        // A run made before the sizes were split holds both, so keep only this size's part.
        const stored = bdb.comparisonResults(d, row.id).filter((r) => r.device === device);
        const url = (i) => '/baselines/' + i.rel_path.replace(/\\/g, '/');
        const results = stored.map((r) => {
            const failed = bdb.isFailure(r.status);
            const screens = {};
            if (failed) for (const i of r.images) {
                const m = /^(.+)-side-by-side-(expected|actual|diff)\.png$/.exec(i.name);
                if (m) (screens[m[1]] = screens[m[1]] || { name: m[1] })[m[2]] = url(i);
            }
            return { id: r.id, title: r.test_title, device: r.device, status: r.status, failed, ignored: r.ignored, error: failed || allScreens ? (r.error || '') : undefined, screens: Object.values(screens) };
        });
        const shots = {};
        for (const i of d.prepare('SELECT name, rel_path FROM comparison_images WHERE comparison_id = ? ORDER BY rowid').all(row.id)) {
            const rel = i.rel_path.replace(/\\/g, '/'); // saved with backslashes on Windows
            const m = (allScreens ? /^(.+)-side-by-side-(expected|actual|diff)\.png$/ : /^((?:phone-)?summary-.+)-side-by-side-(expected|actual|diff)\.png$/).exec(i.name);
            if (!m || i.name.startsWith('phone-') !== (device === 'phone') || !/^comparisons\/[A-Za-z0-9_.\/-]+\.png$/.test(rel) || rel.includes('..')) continue;
            (shots[m[1]] = shots[m[1]] || { name: m[1] })[m[2]] = '/baselines/' + rel;
            if (allScreens) shots[m[1]].order = parseInt(path.basename(rel), 10) || 0;
        }
        const screens = Object.values(shots).filter((x) => x.expected && x.actual);
        const failedCount = results.filter((r) => r.failed).length;
        const skipped = results.filter((r) => r.status === 'skipped').length;
        return { folder: row.folder, comparedAt: row.compared_at, total: results.length, passed: results.length - failedCount - skipped, failed: failedCount, skipped, status: failedCount ? 'failed' : 'passed', capture: cap ? { ...cap } : null, results, screens };
    }, null);
}

const REPORT_GROUPS = ['@Baseline', '@HeaderFooter', '@Images', '@Summary', '@Links', '@Eligibility', '@RetiredMedicare', '@RecommendationFlow'];

function buildReportData(site, stage, device = 'desktop') {
    const cmp = latestAwsComparison(site, stage, device, true);
    if (!cmp) return null;
    let catalog = [];
    try { catalog = JSON.parse(fs.readFileSync(path.join(SITE, 'test-catalog.json'), 'utf8')); } catch { }
    const tests = catalog.filter((t) => t.plan === `baseline-${site}` && t.device === device);
    const byTitle = {};
    const testId = (t) => `${t.device || 'desktop'}|${t.title}`;
    cmp.results.forEach((r) => { byTitle[testId(r)] = r; });
    const count = (list) => {
        const m = { total: list.length, passed: 0, failed: 0, ignored: 0, skipped: 0, flaky: 0, notRun: 0 };
        list.forEach((t) => { const r = byTitle[testId(t)]; if (!r) m.notRun++; else if (r.failed) m[r.ignored ? 'ignored' : 'failed']++; else if (m[r.status] !== undefined) m[r.status]++; else m.notRun++; });
        return m;
    };
    const groups = REPORT_GROUPS.filter((g) => tests.some((t) => t.tags.includes(g))).map((g) => ({ name: g === '@RecommendationFlow' ? 'Recommendation logic' : g, ...count(tests.filter((t) => t.tags.includes(g))) }));
    const screens = [];
    for (const sc of cmp.screens.slice().sort((a, b) => (a.order || 0) - (b.order || 0))) {
        const entry = { name: sc.name };
        for (const k of ['expected', 'actual', 'diff']) {
            const file = path.join(BASELINES, (sc[k] || '').slice('/baselines/'.length));
            if (!sc[k] || !file.startsWith(BASELINES + path.sep) || !fs.existsSync(file)) continue;
            const png = fs.readFileSync(file);
            entry[k] = 'data:image/png;base64,' + png.toString('base64');
            if (png.length > 24) entry[`${k}Size`] = [png.readUInt32BE(16), png.readUInt32BE(20)];
        }
        if (entry.expected && entry.actual) screens.push(entry);
    }
    const w = wizardView(stage, device)[site];
    return { site, stage, device, override: w.override, cmp, overall: count(tests), groups, failures: cmp.results.filter((r) => r.failed), screens, run: lastValidationRun(site, stage, device), migration: w.migrationConfirmed, signOff: w.signOff, urls: { onprem: w.onprem, aws: w.aws }, generatedAt: new Date().toISOString() };
}

async function wizardReportPdf(site, stage, device) {
    const data = buildReportData(site, stage, device);
    if (!data) return { status: 404, body: { error: 'There is no completed AWS post validation for this plan finder yet.' } };
    const { chromium } = require(path.join(ROOT, 'node_modules', 'playwright-core'));
    const browser = await chromium.launch({ channel: 'chrome' });
    try {
        const page = await browser.newPage();
        await page.setContent(require('./wizard/report.js').buildHtml(data), { waitUntil: 'load' });
        const pdf = await page.pdf({ format: 'A4', landscape: true, printBackground: true, margin: { top: '14mm', bottom: '16mm', left: '12mm', right: '12mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="width:100%;font-size:8px;color:#4A5868;text-align:center;font-family:Arial">AskBlue migration validation · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>' });
        return { status: 200, pdf };
    } finally { await browser.close(); }
}

function wizardGateOpen(site, stage, device) {
    const s = readWizardState(stage, device)[site];
    return !!(s && s.migrationConfirmed);
}

function wizardView(stage, device = 'desktop') {
    const state = readWizardState(stage, device), envs = readEnvs(stage);
    const out = {};
    for (const s of REGRESSION_PROJECTS) {
        const { onprem, aws } = envs[s];
        out[s] = { ...state[s], locked: prodLocked(s, stage, device), lastValidationRun: lastValidationRun(s, stage, device), aws, onprem, sameUrl: !!aws && cleanUrl(aws).url === cleanUrl(onprem).url };
    }
    return out;
}

// A person looked at a failed test and decided it is not a problem. Kept with that run only.
function ignoreFailure(body) {
    const site = body && body.site, stage = (body && body.stage) || 'prod';
    if (!REGRESSION_PROJECTS.includes(site)) return { status: 400, body: { error: 'site must be medical, dental or vision.' } };
    if (!STAGES.includes(stage)) return { status: 400, body: { error: 'stage must be staging or prod.' } };
    const device = body.device || 'desktop';
    if (!DEVICES.includes(device)) return { status: 400, body: { error: 'device must be desktop or phone.' } };
    if (readWizardState(stage, device)[site].signOff) return { status: 409, body: { error: 'Already signed off. Sign-offs are read-only.' } };
    const cmp = latestAwsComparison(site, stage, device);
    const result = cmp && cmp.results.find((r) => r.id === body.resultId);
    if (!result || !result.failed) return { status: 409, body: { error: 'That failure is not part of the latest validation run. Reload the page.' } };
    if (body.undo === true) bdb.withDb(ROOT, (d) => bdb.unignoreResult(d, result.id));
    else {
        const by = typeof body.by === 'string' ? body.by.trim() : '', reason = typeof body.reason === 'string' ? body.reason.trim() : '';
        if (!by || by.length > 80 || /[\r\n]/.test(by)) return { status: 400, body: { error: 'Enter your name (one line, up to 80 characters).' } };
        if (!reason || reason.length > 500) return { status: 400, body: { error: 'Say what you checked (up to 500 characters).' } };
        bdb.withDb(ROOT, (d) => bdb.ignoreResult(d, result.id, by, reason));
    }
    return { status: 200, body: { ok: true } };
}

function wizardAction(kind, body) {
    const site = body && body.site, stage = (body && body.stage) || 'prod';
    if (!REGRESSION_PROJECTS.includes(site)) return { status: 400, body: { error: 'site must be medical, dental or vision.' } };
    if (!STAGES.includes(stage)) return { status: 400, body: { error: 'stage must be staging or prod.' } };
    const by = typeof body.by === 'string' ? body.by.trim() : '';
    if (!by || by.length > 80 || /[\r\n]/.test(by)) return { status: 400, body: { error: 'Enter your name (one line, up to 80 characters).' } };
    const device = body.device || 'desktop';
    if (!DEVICES.includes(device)) return { status: 400, body: { error: 'device must be desktop or phone.' } };
    const done = () => ({ status: 200, body: wizardView(stage, device)[site] });
    if (kind === 'override') {
        const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
        if (stage !== 'prod') return { status: 400, body: { error: 'Only Production is locked.' } };
        if (!reason || reason.length > 500) return { status: 400, body: { error: 'Give a reason for the override (up to 500 characters).' } };
        if (prodLocked(site, stage, device)) withWizardDb((d) => d.prepare('INSERT INTO overrides (site, device, reason, created_by, created_at) VALUES (?, ?, ?, ?, ?)').run(site, device, reason, by, new Date().toISOString()));
        return done();
    }
    const state = readWizardState(stage, device);
    if (kind === 'migration') {
        if (state[site].signOff) return { status: 409, body: { error: 'This plan finder is already signed off.' } };
        if (!state[site].migrationConfirmed) withWizardDb((d) => d.prepare('INSERT INTO migrations (site, stage, device, confirmed_at, confirmed_by) VALUES (?, ?, ?, ?, ?)').run(site, stage, device, new Date().toISOString(), by));
        return done();
    }
    if (state[site].signOff) return { status: 409, body: { error: 'Already signed off. Sign-offs are read-only.' } };
    if (prodLocked(site, stage, device)) return { status: 409, body: { error: 'Production sign-off is locked until staging is signed off, or an override is recorded.' } };
    if (!state[site].migrationConfirmed) return { status: 409, body: { error: 'Mark the migration complete first.' } };
    if (body.reviewed !== true || body.plansMatch !== true) return { status: 400, body: { error: 'Tick both confirmations to sign off.' } };
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    if (notes.length > 2000) return { status: 400, body: { error: 'Notes must be at most 2000 characters.' } };
    const run = lastValidationRun(site, stage, device);
    const cmp = latestAwsComparison(site, stage, device);
    if (!run || !cmp || !cmp.capture) return { status: 409, body: { error: 'Run post validation (all tests) for this plan finder before signing off.' } };
    if (cmp.comparedAt < state[site].migrationConfirmed.at) return { status: 409, body: { error: 'The latest AWS run is from before the migration was marked complete. Run post validation again.' } };
    withWizardDb((d) => d.prepare('UPDATE migrations SET signed_off_at = ?, signed_off_by = ?, notes = ?, run_dir = ?, capture_folder = ? WHERE id = (SELECT MAX(id) FROM migrations WHERE site = ? AND stage = ? AND device = ?)').run(new Date().toISOString(), by, notes, run.dir, cmp.capture.folder, site, stage, device));
    return done();
}

const sameMachine = (req) => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '') && /^application\/json/.test(req.headers['content-type'] || '');

function describeRun({ project, testFilter, location, title, device, env, updateSnapshots, headed, capture, label, stage = 'prod' }) {
    const what = title ? `"${title}"` : location || testFilter || (project ? `all ${project} tests` : 'full regression suite');
    const base = (project && (title || location || testFilter) ? `${what} on ${project}` : what) ;
    return project && project.startsWith('baseline-') ? `${base} [${updateSnapshots ? `capture new baseline${label ? ` "${String(label).trim()}"` : ''}` : `compare to ${capture ? `capture ${capture}` : 'latest capture'}`}, ${STAGE_NAMES[stage]} ${env === 'aws' ? 'AWS' : 'On-Prem'}${headed ? ', browser visible' : ''}, ${device === 'phone' ? 'Mobile' : 'Desktop'}]` : base;
}

function startRun(body) {
    if (body.headed === undefined && readSettings().showBrowser) body = { ...body, headed: true };
    const { args, error, baselineEnv, stage, full } = playwrightArgs(body);
    if (error) return { status: 400, body: { error } };
    if (current) return { status: 409, body: { error: `A run is already in progress: ${current.label}` } };

    const report = path.join(WORK, 'report');
    const stats = path.join(WORK, 'stats.json');
    fs.rmSync(report, { recursive: true, force: true });
    fs.rmSync(stats, { force: true });

    const { project, testFilter, location, title, device, env, updateSnapshots, headed, capture, label } = body;
    current = { label: describeRun(body), params: { project, testFilter, location, title, device: baselineEnv ? (device || 'desktop') : device, env, updateSnapshots, headed, capture, stage }, startedAt: new Date().toISOString(), lastLine: 'Starting…', results: {} };
    console.log(`\n▶ ${current.label}\n  playwright ${args.slice(1).join(' ')}`);
    const log = fs.createWriteStream(path.join(WORK, 'last-run.log'));
    const child = spawn(process.execPath, args, {
        cwd: ROOT,
        env: { ...process.env, ...(baselineEnv ? { BASELINE_MOBILE_SCREEN: readSettings().mobileScreen, BASELINE_ENV: baselineEnv, BASELINE_STAGE: stage, BASELINE_FULL: full ? '1' : '', PW_BASELINE_PROJECTS: '1', BASELINE_MODE: updateSnapshots ? 'capture' : 'compare', BASELINE_CAPTURE: !updateSnapshots && capture ? capture : '', BASELINE_LABEL: updateSnapshots && label ? label.trim() : '' } : {}), PLAYWRIGHT_HTML_OUTPUT_DIR: report, PLAYWRIGHT_HTML_OPEN: 'never', PLAYWRIGHT_JSON_OUTPUT_NAME: stats, FORCE_COLOR: '0' },
    });
    activeChild = child;
    const onData = (chunk) => {
        log.write(chunk);
        const lines = chunk.toString().split('\n').filter((l) => l.trim());
        lines.forEach(recordResult);
        if (lines.length) current.lastLine = lines[lines.length - 1].trim().slice(0, 160);
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('close', (code) => {
        activeChild = null;
        clearTimeout(killTimer);
        log.end();
        const runs = fs.existsSync(path.join(SITE, 'runs')) ? fs.readdirSync(path.join(SITE, 'runs')) : [];
        const next = Math.max(0, ...runs.map((d) => parseInt(d, 10) || 0)) + 1;
        const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
        const runDir = `runs/${next}-${stamp}`;
        if (fs.existsSync(report)) fs.cpSync(report, path.join(SITE, runDir), { recursive: true });
        else fs.mkdirSync(path.join(SITE, runDir), { recursive: true });
        const runType = !baselineEnv ? '' : updateSnapshots ? 'capture' : baselineEnv === 'aws' ? 'post-validation' : 'onprem-check';
        const site = project && project.startsWith('baseline-') ? project.slice('baseline-'.length) : '';
        let captureRef = '';
        if (updateSnapshots && site) {
            try {
                const made = bdb.withDb(ROOT, (d) => d.prepare('SELECT folder FROM captures WHERE site = ? AND device = ? AND captured_at >= ? ORDER BY captured_at DESC LIMIT 1').get(site, current.params.device || 'desktop', current.startedAt));
                if (made) captureRef = `${site}/${made.folder}`;
            } catch { }
        }
        buildIndex(runDir, fs.existsSync(stats) ? stats : '', runType, updateSnapshots && label ? String(label).trim() : '', captureRef, stage || '', full ? 'full' : '');
        console.log(`■ Finished (exit ${code}): ${current.label} -> ${runDir}/index.html`);
        lastRun = { label: current.label, params: current.params, results: current.results, runDir };
        current = null;
    });
    return { status: 200, body: { ok: true, local: true } };
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.zip': 'application/zip', '.webm': 'video/webm', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };

const BASELINES = path.join(ROOT, 'baselines');
const BASELINE_TYPES = { '.png': 'image/png', '.json': 'application/json' };

function serveBaselines(req, res) {
    const url = new URL(req.url, 'http://x');
    const urlPath = decodeURIComponent(url.pathname);
    const page = (html) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(html); };
    try {
        if (urlPath === '/baselines' || urlPath === '/baselines/') return page(require('./build-baseline-gallery').build(ROOT, '/baselines/', Object.fromEntries(url.searchParams)));
        if (urlPath === '/baselines/history') return page(require('./build-baseline-history').history(ROOT));
        if (urlPath === '/baselines/comparison') {
            const site = url.searchParams.get('site'), folder = url.searchParams.get('folder');
            const html = REGRESSION_PROJECTS.includes(site) && bdb.FOLDER_PATTERN.test(folder || '') && require('./build-baseline-history').comparison(ROOT, site, folder);
            if (!html) { res.writeHead(404).end('Not found'); return; }
            return page(html);
        }
    } catch (e) { res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end(`Could not read baselines/baselines.db: ${e.message}`); return; }
    const file = path.join(BASELINES, urlPath.slice('/baselines/'.length));
    const type = BASELINE_TYPES[path.extname(file)];
    if (!file.startsWith(BASELINES + path.sep) || !type || !fs.existsSync(file)) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(res);
}

function baselineApi(req, res) {
    const url = new URL(req.url, 'http://x');
    const site = url.searchParams.get('site');
    if (site && !REGRESSION_PROJECTS.includes(site)) return json(res, 400, { error: 'site must be medical, dental or vision.' });
    try {
        if (url.pathname === '/api/baseline/captures') return json(res, 200, bdb.withDb(ROOT, (d) => bdb.listCaptures(d, site || undefined).map(({ id, site: st, folder, environment, stage, label, captured_at, shot_count, commit_sha, device, screen }) => ({ id, site: st, folder, environment, stage, label, captured_at, shot_count, commit_sha, device, screen }))));
        if (url.pathname === '/api/baseline/comparisons') return json(res, 200, bdb.withDb(ROOT, (d) => bdb.listComparisons(d, site || undefined)));
    } catch (e) { return json(res, 500, { error: e.message }); }
    return json(res, 404, { error: 'Not found.' });
}

function stopRun() {
    if (!current || !activeChild) return { status: 409, body: { error: 'No run is in progress.' } };
    if (!current.stopping) {
        current.stopping = true;
        current.lastLine = 'Stopping…';
        console.log(`\n■ Stop requested: ${current.label}`);
        activeChild.kill('SIGINT');
        const child = activeChild;
        killTimer = setTimeout(() => { if (activeChild === child) { console.log('■ Did not exit; killing it.'); child.kill('SIGKILL'); } }, 8000);
    }
    return { status: 200, body: { ok: true, stopping: true } };
}

function renameRun(body) {
    const { dir } = body;
    const name = typeof body.name === 'string' ? body.name.trim() : null;
    if (typeof dir !== 'string' || !/^\d+-\d{8}-\d{6}$/.test(dir)) return { status: 400, body: { error: 'dir must look like 3-20261215-103000.' } };
    if (name === null || name.length > bdb.MAX_LABEL || /[\r\n]/.test(name)) return { status: 400, body: { error: `name must be a single line of at most ${bdb.MAX_LABEL} characters.` } };
    const metaFile = path.join(SITE, 'runs', dir, 'meta.json');
    if (!fs.existsSync(metaFile)) return { status: 404, body: { error: 'That run is not in the history.' } };
    const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
    meta.name = name;
    fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2));
    if (meta.capture && meta.capture.site && meta.capture.folder) {
        try { bdb.withDb(ROOT, (d) => d.prepare('UPDATE captures SET label = ? WHERE site = ? AND folder = ?').run(name || null, meta.capture.site, meta.capture.folder)); } catch { }
    }
    buildIndex();
    return { status: 200, body: { ok: true, name } };
}

function deleteBaselineItem(body) {
    const { kind, site, folder } = body;
    if (!['capture', 'comparison'].includes(kind) || !REGRESSION_PROJECTS.includes(site) || !bdb.FOLDER_PATTERN.test(String(folder || ''))) return { status: 400, body: { error: 'kind, site and folder are required.' } };
    if (current) return { status: 409, body: { error: 'A run is in progress; wait for it to finish.' } };
    const ok = bdb.withDb(ROOT, (d) => (kind === 'capture' ? bdb.deleteCapture(d, ROOT, site, folder) : bdb.deleteComparison(d, ROOT, site, folder)));
    return ok ? { status: 200, body: { ok: true } } : { status: 404, body: { error: 'Not found.' } };
}

function serveFile(req, res) {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(SITE, urlPath);
    if (!file.startsWith(SITE + path.sep) && file !== SITE) { res.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file) || path.basename(file).startsWith('.')) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
}

function json(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
}

fs.mkdirSync(WORK, { recursive: true });
buildCatalog();
buildIndex();

http.createServer((req, res) => {
    if (req.url === '/api/status') return json(res, 200, { local: true, running: !!current, ...(current || {}), lastRun });
    if (req.url === '/api/environments' && req.method === 'GET') return json(res, 200, allEnvs());
    if (req.url === '/api/settings' && req.method === 'GET') return json(res, 200, settingsView());
    const stageOf = () => (new URL(req.url, 'http://x').searchParams.get('stage') === 'staging' ? 'staging' : 'prod');
    const deviceOf = () => (new URL(req.url, 'http://x').searchParams.get('device') === 'phone' ? 'phone' : 'desktop');
    if (req.method === 'GET' && new URL(req.url, 'http://x').pathname === '/api/wizard') return json(res, 200, wizardView(stageOf(), deviceOf()));
    if (req.method === 'GET' && req.url.startsWith('/api/wizard/results')) {
        const site = new URL(req.url, 'http://x').searchParams.get('site');
        if (!REGRESSION_PROJECTS.includes(site)) return json(res, 400, { error: 'site must be medical, dental or vision.' });
        try { return json(res, 200, { comparison: latestAwsComparison(site, stageOf(), deviceOf()), run: lastValidationRun(site, stageOf(), deviceOf()) }); } catch (e) { return json(res, 500, { error: e.message }); }
    }
    if (req.method === 'GET' && req.url.startsWith('/api/wizard/report.pdf')) {
        const site = new URL(req.url, 'http://x').searchParams.get('site');
        if (!REGRESSION_PROJECTS.includes(site)) return json(res, 400, { error: 'site must be medical, dental or vision.' });
        if (new URL(req.url, 'http://x').searchParams.get('format') === 'html') {
            const data = buildReportData(site, stageOf(), deviceOf());
            if (!data) return json(res, 404, { error: 'There is no completed AWS post validation for this plan finder yet.' });
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
            return res.end(require('./wizard/report.js').buildHtml(data));
        }
        wizardReportPdf(site, stageOf(), deviceOf()).then((r) => {
            if (r.pdf) { res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="askblue-${site}-${deviceOf() === 'phone' ? 'mobile' : 'desktop'}-${stageOf()}-post-validation-${new Date().toISOString().slice(0, 10)}.pdf"`, 'Cache-Control': 'no-store' }); res.end(r.pdf); }
            else json(res, r.status, r.body);
        }).catch((e) => json(res, 500, { error: `Could not build the PDF: ${e.message}` }));
        return;
    }
    if (req.method === 'POST' && (['/api/wizard/migration', '/api/wizard/signoff', '/api/wizard/override', '/api/wizard/ignore'].includes(req.url))) {
        if (!sameMachine(req)) return json(res, 403, { error: 'Forbidden.' });
        let data = '';
        req.on('data', (c) => { data += c; if (data.length > 1e5) req.destroy(); });
        req.on('end', () => {
            let body;
            try { body = JSON.parse(data || '{}'); } catch { return json(res, 400, { error: 'Invalid JSON.' }); }
            const result = req.url === '/api/wizard/ignore' ? ignoreFailure(body) : wizardAction(req.url.slice('/api/wizard/'.length), body);
            json(res, result.status, result.body);
        });
        return;
    }
    if (req.url === '/api/settings' && req.method === 'PUT' || req.url === '/api/environments' && req.method === 'PUT' || req.url === '/api/environments/check' && req.method === 'POST') {
        if (!sameMachine(req)) return json(res, 403, { error: 'Forbidden.' });
        let data = '';
        req.on('data', (c) => { data += c; if (data.length > 1e5) req.destroy(); });
        req.on('end', async () => {
            let body;
            try { body = JSON.parse(data || '{}'); } catch { return json(res, 400, { error: 'Invalid JSON.' }); }
            const result = req.url === '/api/settings' ? saveSettings(body) : req.method === 'PUT' ? saveEnvs(body) : await checkUrl(body.url);
            json(res, result.status, result.body);
        });
        return;
    }
    if (req.method === 'GET' && req.url.startsWith('/api/baseline/')) return baselineApi(req, res);
    if (req.method === 'POST' && req.url === '/api/stop') {
        if (!sameMachine(req)) return json(res, 403, { error: 'Forbidden.' });
        req.resume();
        req.on('end', () => { const result = stopRun(); json(res, result.status, result.body); });
        return;
    }
    if (req.method === 'POST' && req.url === '/api/runs/rename') {
        if (!sameMachine(req)) return json(res, 403, { error: 'Forbidden.' });
        let data = '';
        req.on('data', (c) => { data += c; if (data.length > 1e5) req.destroy(); });
        req.on('end', () => {
            let body;
            try { body = JSON.parse(data || '{}'); } catch { return json(res, 400, { error: 'Invalid JSON.' }); }
            const result = renameRun(body);
            json(res, result.status, result.body);
        });
        return;
    }
    if (req.method === 'POST' && req.url === '/api/baseline/delete') {
        if (!sameMachine(req)) return json(res, 403, { error: 'Forbidden.' });
        let data = '';
        req.on('data', (c) => { data += c; if (data.length > 1e5) req.destroy(); });
        req.on('end', () => {
            let body;
            try { body = JSON.parse(data || '{}'); } catch { return json(res, 400, { error: 'Invalid JSON.' }); }
            const result = deleteBaselineItem(body);
            json(res, result.status, result.body);
        });
        return;
    }
    if (req.method === 'POST' && (req.url === '/api/verify' || req.url === '/api/trigger')) {
        let data = '';
        req.on('data', (c) => { data += c; if (data.length > 1e5) req.destroy(); });
        req.on('end', () => {
            if (req.url === '/api/verify') return json(res, 200, { ok: true });
            let body = {};
            try { body = JSON.parse(data || '{}'); } catch { return json(res, 400, { error: 'Invalid JSON.' }); }
            const result = startRun(body);
            json(res, result.status, result.body);
        });
        return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
    if (/^\/baselines([/?]|$)/.test(req.url)) return serveBaselines(req, res);
    serveFile(req, res);
}).listen(PORT, '127.0.0.1', () => {
    console.log(`\nDXUAT-Automation dashboard (local): http://localhost:${PORT}\nRuns execute on this computer; reports are kept in .dashboard/runs/. Ctrl+C to stop.`);
});
