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

const PROJECTS = ['medical', 'dental', 'vision'];
const TAG_PATTERN = /^@[A-Za-z0-9_-]+$/;
const LOCATION_PATTERN = /^(medical|dental|vision)\/[A-Za-z0-9_.-]+\.spec\.ts(:\d+)?$/;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Run Playwright's CLI with this Node directly: spawning npx.cmd on Windows fails without a shell.
const PLAYWRIGHT_CLI = path.join(ROOT, 'node_modules', '@playwright', 'test', 'cli.js');
if (!fs.existsSync(PLAYWRIGHT_CLI)) {
    console.error('Playwright is not installed here. Run "npm install" (and "npx playwright install") first.');
    process.exit(1);
}

let current = null; // { label, params, startedAt, lastLine, results }
let lastRun = null; // the finished run's { label, params, results, runDir }, shown until the next run

// A finished test, as Playwright's list reporter prints it (no TTY, no colour):
//   "  ✓   3 [dental] › tests/dental/askblue.spec.ts:5:5 › Welcome Page Certification (2.4s)"
const RESULT_LINE = /^\s*(✓|✘|-|°)\s+\d+\s+\[(\w+)\]\s+›\s+tests\/(\S+?):(\d+):\d+\s+›\s+(.*?)(?:\s+\(retry #\d+\))?(?:\s+\([\d.]+(?:ms|s|m|h)\))?$/;
const RESULT_STATUS = { '✓': 'passed', '✘': 'failed', '-': 'skipped', '°': 'flaky' };

function recordResult(line) {
    const m = RESULT_LINE.exec(line);
    if (!m) return;
    const [, mark, plan, file, lineNo, titlePath] = m;
    // The list reporter appends the test's tags to its title: "Welcome Page Certification @WelcomePage".
    const title = titlePath.split(' › ').pop().replace(/(\s+@[A-Za-z0-9_-]+)+$/, '');
    current.results[`${plan}|${file}:${lineNo}|${title}`] = RESULT_STATUS[mark];
}

function buildIndex(runDir = '', statsFile = '') {
    const sha = (() => { try { return execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim(); } catch { return ''; } })();
    spawnSync(process.execPath, [path.join(SCRIPTS, 'build-pages-index.js'), SITE, runDir, sha, 'local', '', statsFile], { stdio: 'inherit' });
}

function buildCatalog() {
    console.log('Listing tests…');
    const list = spawnSync(process.execPath, [PLAYWRIGHT_CLI, 'test', '--list', '--reporter=json'], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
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
function playwrightArgs({ project, testFilter, location, title }) {
    const args = [PLAYWRIGHT_CLI, 'test', '--reporter=list,html,json'];
    if (project) {
        if (!PROJECTS.includes(project)) return { error: `project must be one of ${PROJECTS.join(', ')}.` };
        args.push(`--project=${project}`);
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
    return { args };
}

function describeRun({ project, testFilter, location, title }) {
    const what = title ? `"${title}"` : location || testFilter || (project ? `all ${project} tests` : 'full regression suite');
    return project && (title || location || testFilter) ? `${what} on ${project}` : what;
}

function startRun(body) {
    const { args, error } = playwrightArgs(body);
    if (error) return { status: 400, body: { error } };
    if (current) return { status: 409, body: { error: `A run is already in progress: ${current.label}` } };

    const report = path.join(WORK, 'report');
    const stats = path.join(WORK, 'stats.json');
    fs.rmSync(report, { recursive: true, force: true });
    fs.rmSync(stats, { force: true });

    const { project, testFilter, location, title } = body;
    current = { label: describeRun(body), params: { project, testFilter, location, title }, startedAt: new Date().toISOString(), lastLine: 'Starting…', results: {} };
    console.log(`\n▶ ${current.label}\n  playwright ${args.slice(1).join(' ')}`);
    const log = fs.createWriteStream(path.join(WORK, 'last-run.log'));
    const child = spawn(process.execPath, args, {
        cwd: ROOT,
        env: { ...process.env, PLAYWRIGHT_HTML_OUTPUT_DIR: report, PLAYWRIGHT_HTML_OPEN: 'never', PLAYWRIGHT_JSON_OUTPUT_NAME: stats, FORCE_COLOR: '0' },
    });
    const onData = (chunk) => {
        log.write(chunk);
        const lines = chunk.toString().split('\n').filter((l) => l.trim());
        lines.forEach(recordResult);
        if (lines.length) current.lastLine = lines[lines.length - 1].trim().slice(0, 160);
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('close', (code) => {
        log.end();
        const runs = fs.existsSync(path.join(SITE, 'runs')) ? fs.readdirSync(path.join(SITE, 'runs')) : [];
        const next = Math.max(0, ...runs.map((d) => parseInt(d, 10) || 0)) + 1;
        const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
        const runDir = `runs/${next}-${stamp}`;
        if (fs.existsSync(report)) fs.cpSync(report, path.join(SITE, runDir), { recursive: true });
        else fs.mkdirSync(path.join(SITE, runDir), { recursive: true });
        buildIndex(runDir, fs.existsSync(stats) ? stats : '');
        console.log(`■ Finished (exit ${code}): ${current.label} -> ${runDir}/index.html`);
        lastRun = { label: current.label, params: current.params, results: current.results, runDir };
        current = null;
    });
    return { status: 200, body: { ok: true, local: true } };
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.zip': 'application/zip', '.webm': 'video/webm', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };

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
    serveFile(req, res);
}).listen(PORT, '127.0.0.1', () => {
    console.log(`\nDXUAT-Automation dashboard (local): http://localhost:${PORT}\nRuns execute on this computer; reports are kept in .dashboard/runs/. Ctrl+C to stop.`);
});
