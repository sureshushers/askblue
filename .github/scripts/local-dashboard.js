#!/usr/bin/env node
// Runs the test dashboard on this computer: same page as the hosted one, but the Run
// buttons run Playwright here and each finished run's HTML report is added to the
// local Run history. No login (it only listens on 127.0.0.1).
//
//   npm run dashboard            -> http://localhost:4173
//   PORT=5000 npm run dashboard
//
// Generated files live in .dashboard/ (git-ignored).
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn, spawnSync, execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const SITE = path.join(ROOT, '.dashboard');
const WORK = path.join(SITE, '.work');
const PORT = Number(process.env.PORT) || 4173;
const SCRIPTS = __dirname;
const bdb = require(path.join(ROOT, 'utils', 'baseline-db.js')); // baselines/baselines.db: dated captures and comparisons

const REGRESSION_PROJECTS = ['medical', 'dental', 'vision'];
const BASELINE_PROJECTS = REGRESSION_PROJECTS.map((p) => `baseline-${p}`);
const PROJECTS = [...REGRESSION_PROJECTS, ...BASELINE_PROJECTS];
const BASELINE_ENVS = ['onprem', 'aws'];
const TAG_PATTERN = /^@[A-Za-z0-9_-]+$/;
const LOCATION_PATTERN = /^(?:(?:medical|dental|vision)|baseline\/(?:medical|dental|vision))\/[A-Za-z0-9_.-]+\.spec\.ts(:\d+)?$/;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Run Playwright's CLI with this Node directly: spawning npx.cmd on Windows fails without a shell.
const PLAYWRIGHT_CLI = path.join(ROOT, 'node_modules', '@playwright', 'test', 'cli.js');
if (!fs.existsSync(PLAYWRIGHT_CLI)) {
    console.error('Playwright is not installed here. Run "npm install" (and "npx playwright install") first.');
    process.exit(1);
}

let current = null; // { label, params, startedAt, lastLine, results, stopping }
let activeChild = null; // the Playwright process of the run in progress
let killTimer = null;
let lastRun = null; // the finished run's { label, params, results, runDir }, shown until the next run

// A finished test, as Playwright's list reporter prints it (no TTY, no colour):
//   "  ✓   3 [dental] › tests/dental/askblue.spec.ts:5:5 › Welcome Page Certification (2.4s)"
const RESULT_LINE = /^\s*(✓|✘|-|°)\s+\d+\s+\[([\w-]+)\]\s+›\s+tests\/(\S+?):(\d+):\d+\s+›\s+(.*?)(?:\s+\(retry #\d+\))?(?:\s+\([\d.]+(?:ms|s|m|h)\))?$/;
const RESULT_STATUS = { '✓': 'passed', '✘': 'failed', '-': 'skipped', '°': 'flaky' };

function recordResult(line) {
    const m = RESULT_LINE.exec(line);
    if (!m) return;
    const [, mark, plan, file, lineNo, titlePath] = m;
    // The list reporter appends the test's tags to its title: "Welcome Page Certification @WelcomePage".
    const title = titlePath.split(' › ').pop().replace(/(\s+@[A-Za-z0-9_-]+)+$/, '');
    current.results[`${plan}|${file}:${lineNo}|${title}`] = RESULT_STATUS[mark];
}

function buildIndex(runDir = '', statsFile = '', runType = '', runName = '', captureRef = '') {
    const sha = (() => { try { return execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim(); } catch { return ''; } })();
    spawnSync(process.execPath, [path.join(SCRIPTS, 'build-pages-index.js'), SITE, runDir, sha, 'local', '', statsFile, runType, runName, captureRef], { stdio: 'inherit' });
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

/** Turns a dashboard request into Playwright arguments, or returns an error message. */
function playwrightArgs({ project, testFilter, location, title, env, updateSnapshots, headed, capture, label }) {
    const args = [PLAYWRIGHT_CLI, 'test', `--reporter=${project && project.startsWith('baseline-') ? './utils/baseline-db-reporter.js,' : ''}list,html,json,./utils/collapse-steps-reporter.js`];
    if (project) {
        if (!PROJECTS.includes(project)) return { error: `project must be one of ${PROJECTS.join(', ')}.` };
        args.push(`--project=${project}`);
    } else {
        // Suite-wide runs are the regression suite only; baseline runs are started from their own tabs.
        REGRESSION_PROJECTS.forEach((p) => args.push(`--project=${p}`));
    }
    const baseline = !!project && project.startsWith('baseline-');
    if (baseline && env === 'aws') {
        const site = project.slice('baseline-'.length);
        if (!process.env[`PLAYWRIGHT_${site.toUpperCase()}_BASE_URL`] && !readEnvs()[site].aws) return { error: `No AWS URL is configured for ${site}. Add it under Environment URLs first.` };
    }
    if (env !== undefined && !BASELINE_ENVS.includes(env)) return { error: `env must be one of ${BASELINE_ENVS.join(', ')}.` };
    if (baseline && !updateSnapshots) {
        // A compare needs something to compare against; say so up front instead of failing every test.
        const site = project.slice('baseline-'.length);
        const found = bdb.withDb(ROOT, (d) => (capture ? bdb.getCapture(d, site, capture) : bdb.latestCapture(d, site)));
        if (capture && !bdb.FOLDER_PATTERN.test(capture)) return { error: 'capture must look like 20261215-103000.' };
        if (!found) return { error: capture ? `There is no ${site} capture "${capture}".` : `No baseline has been captured for ${site} yet. Run it once on the On-Prem environment with "Capture new baseline" ticked first.` };
    }
    if (baseline && updateSnapshots && !(typeof label === 'string' && label.trim())) return { error: 'Give the baseline run a name.' };
    if (label !== undefined && (typeof label !== 'string' || label.length > bdb.MAX_LABEL || /[\r\n]/.test(label))) return { error: `label must be a single line of at most ${bdb.MAX_LABEL} characters.` };
    if (updateSnapshots) {
        if (!baseline) return { error: 'Capturing a baseline needs a baseline project.' };
        if (env !== 'onprem') return { error: 'The baseline is captured from On-Prem only; AWS runs compare against it.' };
        args.push('--update-snapshots=all'); // every screenshot is re-taken into a NEW dated capture folder (see utils/baseline-db.js)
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
    // Headed = watch the browser. One worker, so there is one window to follow instead of four at once.
    if (headed) args.push('--headed', '--workers=1');
    else if (readSettings().workers) args.push(`--workers=${readSettings().workers}`); // Admin > Workers
    return { args, baselineEnv: baseline ? (env || 'onprem') : undefined };
}

// ---- Settings (.dashboard/settings.json), edited on the dashboard's Admin page ----
const SETTINGS_FILE = path.join(SITE, 'settings.json');
const MAX_WORKERS = 16;
const cpuCount = require('os').cpus().length;

/** { workers: number | null, showBrowser: boolean }: workers null = Playwright's default (half the CPU cores). */
function readSettings() {
    let saved = {};
    try { saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')); } catch { /* none yet */ }
    const w = Number(saved.workers);
    return { workers: Number.isInteger(w) && w >= 1 && w <= MAX_WORKERS ? w : null, showBrowser: saved.showBrowser === true };
}

function settingsView() {
    return { ...readSettings(), cpus: cpuCount, defaultWorkers: Math.max(1, Math.floor(cpuCount / 2)) };
}

function saveSettings(body) {
    const raw = body && body.workers;
    const workers = raw === null || raw === '' || raw === undefined ? null : Number(raw);
    if (workers !== null && (!Number.isInteger(workers) || workers < 1 || workers > MAX_WORKERS)) return { status: 400, body: { error: `Workers must be a whole number from 1 to ${MAX_WORKERS}, or blank for the default.` } };
    if (body.showBrowser !== undefined && typeof body.showBrowser !== 'boolean') return { status: 400, body: { error: 'showBrowser must be true or false.' } };
    const showBrowser = body.showBrowser === undefined ? readSettings().showBrowser : body.showBrowser;
    fs.mkdirSync(SITE, { recursive: true });
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ workers, showBrowser }, null, 2) + '\n');
    return { status: 200, body: settingsView() };
}

// ---- Environment URLs (baseline/environments.json), edited from the dashboard ----
const ENV_FILE = path.join(ROOT, 'baseline', 'environments.json');
const SITE_DEFAULTS = { medical: 'https://askblue.fepblue.org/', dental: 'https://askblue.bcbsfepdental.com/', vision: 'https://askblue.bcbsfepvision.com/' };

function readEnvs() {
    let saved = {};
    try { saved = JSON.parse(fs.readFileSync(ENV_FILE, 'utf8')); } catch { /* none yet */ }
    const out = {};
    for (const s of REGRESSION_PROJECTS) out[s] = { onprem: (saved[s] && saved[s].onprem) || SITE_DEFAULTS[s], aws: (saved[s] && saved[s].aws) || '' };
    return out;
}

/** '' stays '' (unset); otherwise an http(s) URL with no credentials/query/fragment, normalised to origin + path + trailing slash. */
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
    for (const s of REGRESSION_PROJECTS) {
        out[s] = {};
        for (const e of BASELINE_ENVS) {
            const r = cleanUrl(body && body[s] && body[s][e]);
            if (r.error) return { status: 400, body: { error: `${s} ${e === 'aws' ? 'AWS' : 'On-Prem'}: ${r.error}` } };
            if (r.url) out[s][e] = r.url;
        }
        if (!out[s].onprem) return { status: 400, body: { error: `${s}: the On-Prem URL is required.` } };
    }
    fs.mkdirSync(path.dirname(ENV_FILE), { recursive: true });
    fs.writeFileSync(ENV_FILE, JSON.stringify(out, null, 2) + '\n');
    return { status: 200, body: readEnvs() };
}

async function checkUrl(value) {
    const r = cleanUrl(value);
    if (r.error || !r.url) return { status: 400, body: { error: r.error || 'Enter a URL first.' } };
    try {
        const res = await fetch(r.url, { redirect: 'follow', signal: AbortSignal.timeout(10000) });
        return { status: 200, body: { ok: res.ok, httpStatus: res.status, host: new URL(res.url).host } };
    } catch (err) {
        return { status: 200, body: { ok: false, error: String((err && err.cause && err.cause.code) || (err && err.name) || err).slice(0, 80) } };
    }
}

// Mutating routes only accept same-machine, same-page requests: a Host check (blocks DNS rebinding) and a JSON content type (blocks cross-site form posts).
const sameMachine = (req) => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '') && /^application\/json/.test(req.headers['content-type'] || '');

function describeRun({ project, testFilter, location, title, env, updateSnapshots, headed, capture, label }) {
    const what = title ? `"${title}"` : location || testFilter || (project ? `all ${project} tests` : 'full regression suite');
    const base = project && (title || location || testFilter) ? `${what} on ${project}` : what;
    return project && project.startsWith('baseline-') ? `${base} [${updateSnapshots ? `capture new baseline${label ? ` "${String(label).trim()}"` : ''}` : `compare to ${capture ? `capture ${capture}` : 'latest capture'}`}, ${env === 'aws' ? 'AWS' : 'On-Prem'}${headed ? ', browser visible' : ''}]` : base;
}

function startRun(body) {
    // Admin > Show browser applies to every run unless the request says otherwise.
    if (body.headed === undefined && readSettings().showBrowser) body = { ...body, headed: true };
    const { args, error, baselineEnv } = playwrightArgs(body);
    if (error) return { status: 400, body: { error } };
    if (current) return { status: 409, body: { error: `A run is already in progress: ${current.label}` } };

    const report = path.join(WORK, 'report');
    const stats = path.join(WORK, 'stats.json');
    fs.rmSync(report, { recursive: true, force: true });
    fs.rmSync(stats, { force: true });

    const { project, testFilter, location, title, env, updateSnapshots, headed, capture, label } = body;
    current = { label: describeRun(body), params: { project, testFilter, location, title, env, updateSnapshots, headed, capture }, startedAt: new Date().toISOString(), lastLine: 'Starting…', results: {} };
    console.log(`\n▶ ${current.label}\n  playwright ${args.slice(1).join(' ')}`);
    const log = fs.createWriteStream(path.join(WORK, 'last-run.log'));
    const child = spawn(process.execPath, args, {
        cwd: ROOT,
        env: { ...process.env, ...(baselineEnv ? { BASELINE_ENV: baselineEnv, PW_BASELINE_PROJECTS: '1', BASELINE_MODE: updateSnapshots ? 'capture' : 'compare', BASELINE_CAPTURE: !updateSnapshots && capture ? capture : '', BASELINE_LABEL: updateSnapshots && label ? label.trim() : '' } : {}), PLAYWRIGHT_HTML_OUTPUT_DIR: report, PLAYWRIGHT_HTML_OPEN: 'never', PLAYWRIGHT_JSON_OUTPUT_NAME: stats, FORCE_COLOR: '0' },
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
        // A capture run is named (the label it was started with) and remembers which capture it created, so renaming the run renames the capture.
        const site = project && project.startsWith('baseline-') ? project.slice('baseline-'.length) : '';
        let captureRef = '';
        if (updateSnapshots && site) {
            try {
                const made = bdb.withDb(ROOT, (d) => d.prepare('SELECT folder FROM captures WHERE site = ? AND captured_at >= ? ORDER BY captured_at DESC LIMIT 1').get(site, current.startedAt));
                if (made) captureRef = `${site}/${made.folder}`;
            } catch { /* the run is still recorded without the link */ }
        }
        buildIndex(runDir, fs.existsSync(stats) ? stats : '', runType, updateSnapshots && label ? String(label).trim() : '', captureRef);
        console.log(`■ Finished (exit ${code}): ${current.label} -> ${runDir}/index.html`);
        lastRun = { label: current.label, params: current.params, results: current.results, runDir };
        current = null;
    });
    return { status: 200, body: { ok: true, local: true } };
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.zip': 'application/zip', '.webm': 'video/webm', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };

const BASELINES = path.join(ROOT, 'baselines');
const BASELINE_TYPES = { '.png': 'image/png', '.json': 'application/json' };

/**
 * /baselines/ = the live gallery (newest On-Prem capture per tool; ?medical=<capture folder> picks another)
 * /baselines/history = every capture and comparison, /baselines/comparison?site=&folder= = one comparison side by side
 * /baselines/<project>/<capture>/<file>.png|json and /baselines/comparisons/... = the files.
 */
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

/** Captures/comparisons for the dashboard's "compare against" picker. */
function baselineApi(req, res) {
    const url = new URL(req.url, 'http://x');
    const site = url.searchParams.get('site');
    if (site && !REGRESSION_PROJECTS.includes(site)) return json(res, 400, { error: 'site must be medical, dental or vision.' });
    try {
        if (url.pathname === '/api/baseline/captures') return json(res, 200, bdb.withDb(ROOT, (d) => bdb.listCaptures(d, site || undefined).map(({ id, site: st, folder, environment, label, captured_at, shot_count, commit_sha }) => ({ id, site: st, folder, environment, label, captured_at, shot_count, commit_sha }))));
        if (url.pathname === '/api/baseline/comparisons') return json(res, 200, bdb.withDb(ROOT, (d) => bdb.listComparisons(d, site || undefined)));
    } catch (e) { return json(res, 500, { error: e.message }); }
    return json(res, 404, { error: 'Not found.' });
}

/**
 * Stops the run in progress. Ctrl+C-style first (Playwright closes its browsers and still writes the report, marking the
 * unfinished tests interrupted); if it has not exited after a few seconds, it is killed outright.
 */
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

/** Renames a run in the history. If the run made a baseline capture, the capture's label changes with it. */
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
        try { bdb.withDb(ROOT, (d) => d.prepare('UPDATE captures SET label = ? WHERE site = ? AND folder = ?').run(name || null, meta.capture.site, meta.capture.folder)); } catch { /* the capture may have been deleted */ }
    }
    buildIndex(); // the page is rebuilt from meta.json files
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
    if (req.url === '/api/environments' && req.method === 'GET') return json(res, 200, readEnvs());
    if (req.url === '/api/settings' && req.method === 'GET') return json(res, 200, settingsView());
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
    if (req.url === '/baselines' || req.url.startsWith('/baselines/')) return serveBaselines(req, res);
    serveFile(req, res);
}).listen(PORT, '127.0.0.1', () => {
    console.log(`\nDXUAT-Automation dashboard (local): http://localhost:${PORT}\nRuns execute on this computer; reports are kept in .dashboard/runs/. Ctrl+C to stop.`);
});
