#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const [, , pagesDir, newRunDir, sha, ref, runId, statsFile, runType, runName, captureRef, runStage, runFull] = process.argv;

const RUN_TYPES = {
    capture: { label: 'Baseline capture', pill: 'bg-accent-lt text-navy ring-accent/40' },
    'post-validation': { label: 'Post validation', pill: 'bg-brand-pale text-navy ring-brand/40' },
    'onprem-check': { label: 'On-Prem check', pill: 'bg-canvas text-muted ring-muted/30' },
};

const runsRoot = path.join(pagesDir, 'runs');
fs.mkdirSync(runsRoot, { recursive: true });

const PROJECTS = [['medical', 'Medical'], ['dental', 'Dental'], ['vision', 'Vision'],
    ['baseline-medical', 'Baseline · Medical'], ['baseline-dental', 'Baseline · Dental'], ['baseline-vision', 'Baseline · Vision']];

function readReport() {
    if (!statsFile || !fs.existsSync(statsFile)) return null;
    try {
        return JSON.parse(fs.readFileSync(statsFile, 'utf8'));
    } catch {
        return null;
    }
}

function testsFromJsonReport(report) {
    const tests = [];
    const walk = (suite) => {
        (suite.specs || []).forEach((spec) => spec.tests.forEach((t) => tests.push({ project: t.projectName, outcome: t.status, results: t.results })));
        (suite.suites || []).forEach(walk);
    };
    ((report && report.suites) || []).forEach(walk);
    return tests;
}

function testsFromHtmlReport(htmlPath) {
    const html = fs.readFileSync(htmlPath, 'utf8');
    const m = /<template id="playwrightReportBase64">data:application\/zip;base64,([^<]+)<\/template>/.exec(html);
    if (!m) return null;
    const zip = Buffer.from(m[1], 'base64');
    const eocd = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    if (eocd < 0) return null;
    let p = zip.readUInt32LE(eocd + 16);
    for (let i = zip.readUInt16LE(eocd + 10); i > 0; i--) {
        const method = zip.readUInt16LE(p + 10);
        const size = zip.readUInt32LE(p + 20);
        const nameLen = zip.readUInt16LE(p + 28);
        const local = zip.readUInt32LE(p + 42);
        if (zip.toString('utf8', p + 46, p + 46 + nameLen) === 'report.json') {
            const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
            const data = zip.subarray(start, start + size);
            const report = JSON.parse((method === 8 ? zlib.inflateRawSync(data) : data).toString('utf8'));
            return report.files.flatMap((f) => f.tests.map((t) => ({ project: t.projectName, outcome: t.outcome, results: t.results, duration: t.duration })));
        }
        p += 46 + nameLen + zip.readUInt16LE(p + 30) + zip.readUInt16LE(p + 32);
    }
    return null;
}

function summarizeProjects(tests) {
    const out = {};
    const OUTCOME = { expected: 'passed', unexpected: 'failed', flaky: 'flaky', skipped: 'skipped' };
    tests.forEach((t) => {
        if (!t.project) return;
        const project = t.project.replace(/-phone$/, ''); // a tool's desktop and phone tests count together
        const s = (out[project] = out[project] || { passed: 0, failed: 0, flaky: 0, skipped: 0, start: Infinity, end: 0, sum: 0 });
        if (OUTCOME[t.outcome]) s[OUTCOME[t.outcome]]++;
        (t.results || []).forEach((r) => {
            const start = Date.parse(r.startTime);
            if (!isNaN(start)) {
                s.start = Math.min(s.start, start);
                s.end = Math.max(s.end, start + (r.duration != null ? r.duration : t.duration || 0));
            }
        });
        s.sum += t.duration || (t.results || []).reduce((a, r) => a + (r.duration || 0), 0);
    });
    Object.values(out).forEach((s) => {
        s.durationMs = Math.round(isFinite(s.start) ? s.end - s.start : s.sum);
        s.status = s.failed ? 'failed' : s.flaky ? 'flaky' : s.passed ? 'passed' : 'unknown';
        delete s.start;
        delete s.end;
        delete s.sum;
    });
    return out;
}

function statusFromStats(stats) {
    if (!stats) return 'unknown';
    if (stats.unexpected > 0) return 'failed';
    if (stats.flaky > 0) return 'flaky';
    return 'passed';
}

if (newRunDir) {
    const report = readReport();
    const stats = (report && report.stats) || null;
    const meta = {
        dir: path.basename(newRunDir),
        sha: (sha || '').slice(0, 7),
        ref: ref || '',
        runId: runId || '',
        runType: runType || '',
        name: runName || '',
        stage: runStage || undefined,
        full: runFull === 'full' || undefined,
        capture: /^(medical|dental|vision)\/\d{8}-\d{6}(-\d+)?$/.test(captureRef || '') ? { site: captureRef.split('/')[0], folder: captureRef.split('/')[1] } : undefined,
        timestamp: new Date().toISOString(),
        status: statusFromStats(stats),
        stats: stats
            ? {
                  durationMs: Math.round(stats.duration || 0),
                  passed: stats.expected || 0,
                  failed: stats.unexpected || 0,
                  flaky: stats.flaky || 0,
                  skipped: stats.skipped || 0,
              }
            : null,
        projects: report ? summarizeProjects(testsFromJsonReport(report)) : null,
        // 'phone' when every migration test in the run was a mobile one.
        device: report && testsFromJsonReport(report).some((t) => /^baseline-.*-phone$/.test(t.project)) && !testsFromJsonReport(report).some((t) => /^baseline-(medical|dental|vision)$/.test(t.project)) ? 'phone' : undefined,
    };
    fs.writeFileSync(path.join(pagesDir, newRunDir, 'meta.json'), JSON.stringify(meta, null, 2));
}

const runDirs = fs
    .readdirSync(runsRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => parseInt(b, 10) - parseInt(a, 10));

const runs = runDirs.map((dir) => {
    const metaPath = path.join(runsRoot, dir, 'meta.json');
    let m = { dir, sha: '', ref: '', timestamp: '', status: 'unknown', stats: null };
    if (fs.existsSync(metaPath)) {
        try {
            m = { ...m, ...JSON.parse(fs.readFileSync(metaPath, 'utf8')) };
        } catch {
        }
        const reportPath = path.join(runsRoot, dir, 'index.html');
        if (m.projects === undefined && fs.existsSync(reportPath)) {
            try {
                const tests = testsFromHtmlReport(reportPath);
                m.projects = tests ? summarizeProjects(tests) : null;
            } catch {
                m.projects = null;
            }
            const { dir: _dir, ...saved } = m;
            fs.writeFileSync(metaPath, JSON.stringify({ dir, ...saved }, null, 2));
        }
    }
    return m;
});

const latest = runs[0] || null;
const totalRuns = runs.length;
const runsWithStats = runs.filter((r) => r.stats);
const passRate = runsWithStats.length
    ? Math.round(
          (runsWithStats.filter((r) => r.status === 'passed').length / runsWithStats.length) * 100
      )
    : null;

function formatDuration(ms) {
    if (ms == null) return '—';
    if (ms < 1000) return `${Math.round(ms)}ms`;
    const totalSeconds = ms / 1000;
    if (totalSeconds < 60) return `${totalSeconds.toFixed(1)}s`;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.round(totalSeconds % 60);
    return `${minutes}m ${seconds}s`;
}

function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

const STATUS_STYLES = {
    passed: { label: 'Passed', dot: 'bg-ok', pill: 'bg-ok-lt text-ok ring-ok/20' },
    failed: { label: 'Failed', dot: 'bg-bad', pill: 'bg-bad-lt text-bad ring-bad/20' },
    flaky: { label: 'Flaky', dot: 'bg-warn', pill: 'bg-warn-lt text-warn ring-warn/20' },
    unknown: { label: 'Unknown', dot: 'bg-muted', pill: 'bg-canvas text-muted ring-muted/20' },
};

function statusPill(status) {
    const s = STATUS_STYLES[status] || STATUS_STYLES.unknown;
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${s.pill}"><span class="h-1.5 w-1.5 rounded-full ${s.dot}"></span>${s.label}</span>`;
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function countsHtml(stats) {
    if (!stats) return '—';
    return `<span class="text-ok">${stats.passed}✓</span>${stats.failed ? ` <span class="text-bad">${stats.failed}✗</span>` : ''}${stats.flaky ? ` <span class="text-warn">${stats.flaky}⚠</span>` : ''}`;
}

function runTypeHtml(r) {
    const t = RUN_TYPES[r.runType];
    return t ? `<span class="inline-block rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${t.pill}">${t.label}</span>` : '<span class="text-muted" title="Recorded before run types were saved">—</span>';
}

function sitesHtml(r) {
    const sites = PROJECTS.filter(([p]) => r.projects && r.projects[p]);
    if (!sites.length) return '<span class="text-muted">—</span>';
    return sites.map(([, name]) => `<span class="inline-block rounded bg-brand-pale/70 px-1.5 py-0.5 text-[11px] font-medium text-navy">${name}</span>`).join(' ');
}

function historyTable(project) {
    const typed = !!project && project.startsWith('baseline-');
    const rows = project ? runs.filter((r) => r.projects && r.projects[project]) : runs;
    const body = rows
        .map((r) => {
            const s = project ? r.projects[project] : r.stats;
            const status = project ? s.status : r.status;
            const report = `runs/${encodeURIComponent(r.dir)}/index.html${project ? `#?q=${encodeURIComponent(`p:${project}`)}` : ''}`;
            return `
        <tr${typed ? ` data-stage="${r.stage === 'staging' ? 'staging' : 'prod'}" data-device="${r.device === 'phone' ? 'phone' : 'desktop'}"` : ''} class="border-b border-rule last:border-0 hover:bg-canvas">
          <td class="py-3 pl-4 pr-2">${statusPill(status)}</td>
          <td class="py-3 px-2 font-mono text-xs text-muted">#${escapeHtml(r.dir.split('-')[0])}</td>${typed ? `
          <td class="py-3 px-2 whitespace-nowrap">${r.stage === 'staging' ? 'Staging' : 'Production'}</td>
          <td class="py-3 px-2 whitespace-nowrap">${runTypeHtml(r)}</td>
          <td class="py-3 px-2 max-w-[16rem]"><span class="run-name text-navy break-words">${r.name ? escapeHtml(r.name) : '<span class="text-muted">—</span>'}</span>
            <button type="button" data-rename-run="${escapeHtml(r.dir)}" data-run-name="${escapeHtml(r.name || '')}" class="ml-1 align-middle rounded px-1.5 py-0.5 text-xs text-muted ring-1 ring-inset ring-rule hover:bg-brand-pale hover:text-navy" title="Edit the name of this run" aria-label="Edit the name of run ${escapeHtml(r.dir.split('-')[0])}">&#9998; Edit</button></td>` : ''}
${project ? '' : `
          <td class="py-3 px-2 whitespace-nowrap">${sitesHtml(r)}</td>`}
          <td class="py-3 px-2 text-muted whitespace-nowrap">${countsHtml(s)}</td>
          <td class="py-3 px-2 text-muted">${formatDuration(s && s.durationMs)}</td>
          <td class="py-3 px-2 text-muted whitespace-nowrap">${formatDate(r.timestamp)}</td>
          <td class="py-3 pl-2 pr-4 text-right">
            <a href="${report}" target="_blank" rel="noopener" class="inline-flex items-center gap-1 rounded-md bg-navy px-2.5 py-1.5 text-xs font-medium text-white hover:bg-brand whitespace-nowrap">View report</a>
          </td>
        </tr>`;
        })
        .join('\n');
    const cols = typed ? 9 : project ? 6 : 7;
    const name = project && PROJECTS.find(([p]) => p === project)[1];
    return `
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="table-head text-left text-xs font-bold uppercase tracking-wider text-white">
              <th class="py-2.5 pl-4 pr-2">Status</th>
              <th class="py-2.5 px-2">Run</th>${typed ? `
              <th class="py-2.5 px-2">Stage</th>
              <th class="py-2.5 px-2">Type</th>
              <th class="py-2.5 px-2">Name</th>` : ''}
              ${project ? '' : `
              <th class="py-2.5 px-2">Sites</th>`}
              <th class="py-2.5 px-2">Tests</th>
              <th class="py-2.5 px-2">Duration</th>
              <th class="py-2.5 px-2">Date</th>
              <th class="py-2.5 pl-2 pr-4"></th>
            </tr>
          </thead>
          <tbody>${typed ? `
<tr data-stage-empty class="hidden"><td colspan="${cols}" class="py-8 text-center text-muted">No runs in this stage yet for this screen size.</td></tr>` : ''}
${body || `<tr><td colspan="${cols}" class="py-8 text-center text-muted">${project ? `No runs have included ${name} tests yet.` : 'No runs yet.'}</td></tr>`}
          </tbody>
        </table>
      </div>`;
}

const siteHistorySections = PROJECTS.map(([p, name]) => `
    <section data-site-history="${p}" class="hidden rounded-lg bg-white shadow-sm overflow-hidden">
      <div class="px-5 py-4 border-b border-rule">
        <h2 class="font-display text-lg text-navy">${p.startsWith('baseline-') ? `${name.replace('Baseline · ', '')} Run History` : `${name} run history`}</h2>
        <p class="mt-1 text-xs text-muted">${p.startsWith('baseline-') ? `Every ${name.replace('Baseline · ', '')} migration run in the selected stage. View report opens it filtered to these tests.` : `Every run that included ${name} tests, with the ${name} results only. View report opens it filtered to ${name}.`}</p>
      </div>${historyTable(p)}
    </section>`).join('\n');

const LOGO = `data:image/png;base64,${fs.readFileSync(path.join(__dirname, 'assets', 'fep-logo.png')).toString('base64')}`;

const heroStatus = latest ? STATUS_STYLES[latest.status] || STATUS_STYLES.unknown : STATUS_STYLES.unknown;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DXUAT-Automation</title>
<link rel="icon" type="image/png" href="${LOGO}">
<script src="https://cdn.tailwindcss.com"></script>
<script>
  // Colours from the FEP DX-UAT QA Dashboard (Dashy).
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          topbar: '#002743', navy: '#005876', 'navy-dark': '#003A52',
          brand: '#008CC6', 'brand-light': '#92CDEA', 'brand-pale': '#D6E4F0',
          accent: '#E78D1F', 'accent-lt': '#FDF0DC', teal: '#00797C',
          ink: '#404040', muted: '#767B7A', canvas: '#F2F6F9', rule: '#E0E6EA',
          ok: '#1B7A3E', 'ok-lt': '#E3F2E9', bad: '#B71C1C', 'bad-lt': '#FCE4E4', warn: '#C98A02', 'warn-lt': '#FFF6E0',
        },
        fontFamily: { display: ['Georgia', '"Times New Roman"', 'serif'] },
      },
    },
  };
</script>
<style>
  body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  .topbar-stripe { height: 3px; background: linear-gradient(90deg, #008CC6 0%, #00797C 34%, #E78D1F 67%, #B71C1C 100%); }
  .table-head th { background: linear-gradient(180deg, #005876 0%, #003A52 100%); }
  .card-accent { position: relative; overflow: hidden; }
  .card-accent::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #008CC6, #92CDEA); }
  .card-accent.accent-teal::before { background: linear-gradient(90deg, #00797C, #5FC9CB); }
  .card-accent.accent-orange::before { background: linear-gradient(90deg, #E78D1F, #F7C877); }
  .toast { transition: opacity .2s ease, transform .2s ease; }

  /* Sidebar, as on the FEP DX-UAT QA Dashboard (Dashy). The header is 52px plus its 3px stripe. */
  .app-shell { display: flex; align-items: flex-start; }
  .sidebar {
    width: 220px; flex-shrink: 0; display: flex; flex-direction: column; padding: 14px 0;
    background: linear-gradient(180deg, #005876 0%, #003A52 100%); border-right: 2px solid #003A52;
    min-height: calc(100vh - 55px); position: sticky; top: 55px;
  }
  .tab-btn {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    padding: 13px 24px; font-size: 12.5px; font-weight: 600; color: #92CDEA; text-align: left;
    letter-spacing: .04em; text-transform: uppercase; border-left: 3px solid transparent;
    transition: color .15s, border-color .15s, background .15s;
  }
  .tab-btn:hover { color: #fff; background: rgba(255,255,255,.06); }
  .tab-btn.active { color: #fff; border-left-color: #E78D1F; background: rgba(255,255,255,.1); }
  .tab-count { font-size: 11px; font-weight: 500; letter-spacing: 0; opacity: .75; }
  .nav-children { display: flex; flex-direction: column; flex-shrink: 0; }
  .nav-children[hidden] { display: none; }
  .nav-children .tab-btn { padding-left: 40px; }
  .nav-chevron { font-size: 10px; transition: transform .15s; }
  .nav-toggle[aria-expanded="true"] .nav-chevron { transform: rotate(90deg); }
  .section-heading { font-family: Georgia, "Times New Roman", serif; font-size: 22px; color: #005876; padding-bottom: 11px; position: relative; }
  .section-heading::after {
    content: ""; position: absolute; left: 0; bottom: 0; width: 44px; height: 3px; border-radius: 2px;
    background: linear-gradient(90deg, #008CC6, #00797C);
  }
  @media (max-width: 900px) {
    .app-shell { flex-direction: column; align-items: stretch; }
    .sidebar {
      width: 100%; flex-direction: row; min-height: auto; position: static; padding: 0;
      border-right: none; border-bottom: 2px solid #003A52; overflow-x: auto; -webkit-overflow-scrolling: touch;
    }
    .tab-btn { border-left: none; border-bottom: 3px solid transparent; flex-shrink: 0; white-space: nowrap; padding: 12px 18px; }
    .tab-btn.active { border-bottom-color: #E78D1F; }
    .nav-children { flex-direction: row; }
    .nav-children .tab-btn { padding-left: 18px; }
  }
</style>
</head>
<body class="min-h-screen bg-canvas text-ink">

  <header class="bg-topbar sticky top-0 z-10 shadow-md">
    <div class="px-4 sm:px-8 h-[52px] flex items-center justify-between gap-3">
      <div class="flex items-center gap-3.5 min-w-0">
        <img src="${LOGO}" alt="BlueCross BlueShield Federal Employee Program" class="h-9 w-auto shrink-0">
        <span class="font-display text-base text-white truncate">DXUAT-Automation</span>
      </div>
      <div class="flex items-center gap-4 shrink-0">
        <span id="localBadge" class="hidden rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-brand-light ring-1 ring-inset ring-brand-light/30">Local<span class="hidden sm:inline"> - runs on this computer</span></span>
        <button id="signOutBtn" class="hidden text-sm text-brand-light hover:text-white">Sign out</button>
      </div>
    </div>
    <div class="topbar-stripe"></div>
  </header>

  <div id="loginGate" class="mx-auto max-w-sm px-4 py-16 sm:py-24">
    <div class="rounded-lg bg-white shadow-sm p-6">
      <h1 class="font-display text-xl text-navy">Sign in</h1>
      <p class="mt-1 text-sm text-muted">Sign in to view test reports and trigger runs.</p>
      <form id="loginForm" class="mt-4 space-y-3">
        <div>
          <label class="block text-xs font-medium text-muted mb-1" for="loginUsername">Username</label>
          <input id="loginUsername" type="text" autocomplete="username" class="w-full rounded-lg border border-rule bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-brand focus:ring-brand/20" />
        </div>
        <div>
          <label class="block text-xs font-medium text-muted mb-1" for="loginPassword">Password</label>
          <input id="loginPassword" type="password" autocomplete="current-password" class="w-full rounded-lg border border-rule bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-brand focus:ring-brand/20" />
        </div>
        <p id="loginError" class="hidden text-sm text-bad"></p>
        <button type="submit" id="loginSubmit" class="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy disabled:opacity-50">Sign in</button>
      </form>
    </div>
  </div>

  <div id="dashboardApp" class="hidden">
  <div class="app-shell">
  <nav id="sidebar" class="sidebar" aria-label="Pages"></nav>
  <main class="flex-1 min-w-0">
  <div class="mx-auto max-w-6xl px-4 sm:px-8 pt-7 pb-12 space-y-7">

    <div id="pageHead">
      <h1 id="pageHeading" class="section-heading">Overview</h1>
      <p id="pageSub" class="mt-2 text-xs text-muted"></p>
    </div>

    <div id="runModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/80 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="runModalTitle">
      <div class="w-full max-w-4xl rounded-2xl bg-white p-6 sm:p-10 shadow-2xl space-y-7">
        <div>
          <div class="flex items-center gap-3 text-brand">
            <svg class="animate-spin h-6 w-6 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
            <h2 id="runModalTitle" class="font-display text-3xl text-navy">Tests are running</h2>
          </div>
          <p id="runModalLabel" class="mt-2 text-base text-muted break-words"></p>
        </div>
        <div>
          <div class="flex items-end justify-between mb-2">
            <span id="runModalDone" class="text-lg font-semibold text-navy"></span>
            <span id="runModalPct" class="font-display text-4xl text-navy"></span>
          </div>
          <div class="h-6 w-full rounded-full bg-brand-pale overflow-hidden" role="progressbar" aria-valuemin="0" aria-valuemax="100" id="runModalBar">
            <div id="runModalFill" class="h-full rounded-full bg-brand transition-all duration-500" style="width:0%"></div>
          </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          <div class="rounded-xl bg-ok-lt p-4"><div id="runModalPassed" class="font-display text-4xl text-ok">0</div><div class="text-xs font-semibold uppercase tracking-wide text-ok">Passed</div></div>
          <div class="rounded-xl bg-bad-lt p-4"><div id="runModalFailed" class="font-display text-4xl text-bad">0</div><div class="text-xs font-semibold uppercase tracking-wide text-bad">Failed</div></div>
          <div class="rounded-xl bg-warn-lt p-4"><div id="runModalFlaky" class="font-display text-4xl text-warn">0</div><div class="text-xs font-semibold uppercase tracking-wide text-warn">Flaky</div></div>
          <div class="rounded-xl bg-canvas p-4 ring-1 ring-inset ring-rule"><div id="runModalSkipped" class="font-display text-4xl text-muted">0</div><div class="text-xs font-semibold uppercase tracking-wide text-muted">Skipped</div></div>
          <div class="rounded-xl bg-brand-pale/60 p-4"><div id="runModalLeft" class="font-display text-4xl text-navy">0</div><div class="text-xs font-semibold uppercase tracking-wide text-navy">Remaining</div></div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
          <span id="runModalNow" class="min-w-0 truncate"></span>
          <span>Elapsed <span id="runModalElapsed" class="font-mono text-navy">0:00</span></span>
        </div>
        <button id="runModalStop" type="button" class="w-full rounded-2xl bg-bad px-6 py-6 text-3xl font-extrabold uppercase tracking-wide text-white shadow-lg hover:bg-red-800 focus:outline-none focus:ring-4 focus:ring-bad/40 disabled:opacity-60 disabled:cursor-wait">&#9632; Stop tests</button>
      </div>
    </div>

    <p id="statusMsg" class="hidden rounded-lg bg-brand-pale/60 ring-1 ring-inset ring-brand/20 px-4 py-2.5 text-sm text-navy"></p>

    <section data-overview class="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <div class="card-accent sm:col-span-2 rounded-lg bg-white p-5 shadow-sm">
        <div class="text-xs font-semibold uppercase tracking-wide text-muted">Latest run</div>
        <div class="mt-2 flex items-center gap-3">
          <span class="h-3 w-3 rounded-full ${heroStatus.dot}"></span>
          <span class="font-display text-3xl text-navy">${heroStatus.label}</span>
        </div>
        <div class="mt-2 text-sm text-muted">${latest ? `Run #${escapeHtml(latest.dir.split('-')[0])} on ${escapeHtml(latest.ref) || 'unknown branch'} · ${formatDate(latest.timestamp)}` : 'No runs yet'}</div>
        ${latest ? `<a href="runs/${encodeURIComponent(latest.dir)}/index.html" target="_blank" rel="noopener" class="mt-4 inline-flex items-center gap-1 rounded-md bg-navy px-3 py-1.5 text-sm font-medium text-white hover:bg-brand">View latest report</a>` : ''}
      </div>
      <div class="card-accent accent-teal rounded-lg bg-white p-5 shadow-sm">
        <div class="text-xs font-semibold uppercase tracking-wide text-muted">Pass rate</div>
        <div class="mt-2 font-display text-3xl text-navy">${passRate == null ? '—' : `${passRate}%`}</div>
        <div class="mt-1 text-sm text-muted">across ${runsWithStats.length} run(s)</div>
      </div>
      <div class="card-accent accent-orange rounded-lg bg-white p-5 shadow-sm">
        <div class="text-xs font-semibold uppercase tracking-wide text-muted">Total runs</div>
        <div class="mt-2 font-display text-3xl text-navy">${totalRuns}</div>
        <div class="mt-1 text-sm text-muted">last ${formatDuration(latest && latest.stats && latest.stats.durationMs)}</div>
      </div>
    </section>

    <section id="wizardPanel" class="hidden" aria-label="AWS Migration Tests"></section>

    <section id="adminPanel" class="hidden rounded-lg bg-white shadow-sm">
      <div class="px-5 py-4 border-b border-rule"><h2 class="font-display text-lg text-navy">Environment URLs</h2></div>
      <div class="p-5 space-y-3">
        <div id="envTable" class="space-y-2 text-sm"></div>
        <div class="flex items-center gap-3 pt-1">
          <button id="envSave" type="button" class="rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy disabled:opacity-50">Save URLs</button>
          <span id="envMsg" class="text-xs text-muted" role="status"></span>
        </div>
        <p class="text-xs text-muted">On-Prem and AWS address of each tool, for staging and for Production. Saved to baseline/environments.json on this computer (not committed). Runs pick the new URLs up on their next start. A blank URL blocks those runs for that tool; only a blank Production On-Prem URL falls back to the public site.</p>
      </div>
      <div class="px-5 py-4 border-y border-rule"><h2 class="font-display text-lg text-navy">Test runs</h2></div>
      <div class="p-5 space-y-3">
        <div class="flex flex-wrap items-center gap-3 text-sm text-navy">
          <label class="flex items-center gap-2">Parallel workers
            <input id="workersInput" type="number" min="1" max="16" step="1" placeholder="Auto" class="w-24 rounded-md border border-rule bg-white px-2 py-1 text-sm" />
          </label>
          <button id="workersSave" type="button" class="rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy disabled:opacity-50">Save</button>
          <span id="workersMsg" class="text-xs text-muted" role="status"></span>
        </div>
        <p id="workersHint" class="text-xs text-muted">How many tests run at the same time on this computer. Leave blank for Playwright's default. The number is ignored while Show browser is ticked (see Headless). Applies to every run started from this dashboard.</p>
      </div>
      <div class="px-5 py-4 border-y border-rule"><h2 class="font-display text-lg text-navy">Mobile screen size</h2></div>
      <div class="p-5 space-y-3">
        <div class="flex flex-wrap items-center gap-3 text-sm text-navy">
          <label class="flex items-center gap-2">Screen
            <select id="mobileScreenInput" class="rounded-md border border-rule bg-white px-2 py-1 text-sm"></select>
          </label>
          <button id="screenSave" type="button" class="rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy disabled:opacity-50">Save</button>
          <span id="screenMsg" class="text-xs text-muted" role="status"></span>
        </div>
        <p class="text-xs text-muted">Phone sizes from Chrome's device toolbar, used by the next mobile capture. A mobile validation always runs at the size its capture was taken at, so capture again after changing this.</p>
      </div>
      <div class="px-5 py-4 border-y border-rule"><h2 class="font-display text-lg text-navy">Headless</h2></div>
      <div class="p-5 space-y-3">
        <div class="flex flex-wrap items-center gap-3 text-sm text-navy">
          <label class="flex items-center gap-2" title="Opens a visible Chrome window so you can watch the run. Tests then run one at a time.">
            <input id="showBrowserInput" type="checkbox" class="rounded border-rule" />
            Show browser (runs one test at a time)
          </label>
          <button id="headlessSave" type="button" class="rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy disabled:opacity-50">Save</button>
          <span id="headlessMsg" class="text-xs text-muted" role="status"></span>
        </div>
        <p class="text-xs text-muted">Unticked = headless: tests run without a browser window. Ticked = a visible Chrome window opens so you can watch, and tests run one at a time. Applies to every run started from this dashboard.</p>
      </div>
    </section>

    <section id="runSection" class="rounded-lg bg-white shadow-sm">
      <div class="flex items-center justify-between px-5 py-4 border-b border-rule">
        <h2 id="runTestsHeading" class="font-display text-lg text-navy">Run tests</h2>
      </div>
      <div class="p-5 space-y-4">
        <div id="baselineControls" class="hidden rounded-lg bg-brand-pale/40 ring-1 ring-inset ring-brand/20 p-4 space-y-3">
          <div class="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-navy">
            <label class="flex items-center gap-2">Environment
              <select id="baselineEnv" class="rounded-md border border-rule bg-white px-2 py-1 text-sm">
                <option value="onprem">On-Prem</option>
                <option value="aws">AWS</option>
              </select>
            </label>
          </div>
          <div class="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-navy">
            <label class="flex items-center gap-2" title="Which saved capture this run is compared against. The baseline and the AWS run do not have to happen together.">Compare against
              <select id="baselineCapturePick" class="rounded-md border border-rule bg-white px-2 py-1 text-sm max-w-xs">
                <option value="">Latest On-Prem capture</option>
              </select>
            </label>
          </div>
          <p class="text-xs text-muted">Environment URLs, the number of workers and Show browser are set under <a href="#admin" id="adminLink" class="font-semibold text-brand underline">Admin</a>.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="runAllBtn" class="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-navy disabled:opacity-50 disabled:cursor-not-allowed">
            ▶ Run full regression suite
          </button>
          <div id="groupChips" class="flex flex-wrap gap-2"></div>
        </div>
        <div data-site-only class="hidden space-y-4">
          <input id="testSearch" type="search" placeholder="Search tests or tags, e.g. DSN-42, @Rates" aria-label="Search tests"
            class="w-full rounded-lg border border-rule bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-brand focus:ring-brand/20" />
          <div id="testCount" class="text-xs text-muted"></div>
          <div id="testMenu" class="space-y-2"></div>
        </div>
      </div>
    </section>

    <section data-overview class="rounded-lg bg-white shadow-sm overflow-hidden">
      <div class="px-5 py-4 border-b border-rule">
        <h2 class="font-display text-lg text-navy">Run history</h2>
      </div>${historyTable()}
    </section>
${siteHistorySections}

  </div>
  </main>
  </div>
  </div>

  <div id="toast" class="toast fixed bottom-6 right-6 max-w-sm rounded-lg bg-navy text-white px-4 py-3 text-sm shadow-lg opacity-0 translate-y-2 pointer-events-none"></div>

<link rel="stylesheet" href="wizard.css">
<script src="wizard.js"></script>
<script>
(function () {
  var USERNAME_KEY = 'askblue-dashboard-username';
  var PASSWORD_KEY = 'askblue-dashboard-password';

  function getCreds() {
    var username = localStorage.getItem(USERNAME_KEY) || '';
    var password = localStorage.getItem(PASSWORD_KEY) || '';
    return username && password ? { username: username, password: password } : null;
  }
  function setCreds(username, password) {
    localStorage.setItem(USERNAME_KEY, username);
    localStorage.setItem(PASSWORD_KEY, password);
  }
  function clearCreds() {
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(PASSWORD_KEY);
  }

  function toast(message, ok) {
    var el = document.getElementById('toast');
    el.textContent = message;
    el.classList.toggle('bg-bad', !ok);
    el.classList.toggle('bg-navy', ok);
    el.classList.remove('opacity-0', 'translate-y-2');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      el.classList.add('opacity-0', 'translate-y-2');
    }, 4000);
  }

  var loginGate = document.getElementById('loginGate');
  var dashboardApp = document.getElementById('dashboardApp');
  var signOutBtn = document.getElementById('signOutBtn');
  var loginError = document.getElementById('loginError');
  var loginSubmit = document.getElementById('loginSubmit');
  var testMenuLoaded = false;

  function showLogin(message) {
    dashboardApp.classList.add('hidden');
    loginGate.classList.remove('hidden');
    signOutBtn.classList.add('hidden');
    if (message) {
      loginError.textContent = message;
      loginError.classList.remove('hidden');
    }
  }

  function showDashboard() {
    loginGate.classList.add('hidden');
    dashboardApp.classList.remove('hidden');
    signOutBtn.classList.remove('hidden');
    if (!testMenuLoaded) {
      testMenuLoaded = true;
      renderNav();
      renderPage();
      loadTestMenu();
    }
  }

  function verify(username, password) {
    return fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username, password: password }),
    }).then(function (r) { return r.json().then(function (body) { return { ok: r.ok, body: body }; }); });
  }

  document.getElementById('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var username = document.getElementById('loginUsername').value.trim();
    var password = document.getElementById('loginPassword').value;
    if (!username || !password) return;
    loginError.classList.add('hidden');
    loginSubmit.disabled = true;
    loginSubmit.textContent = 'Signing in…';
    verify(username, password)
      .then(function (res) {
        if (res.ok) {
          setCreds(username, password);
          showDashboard();
        } else {
          loginError.textContent = (res.body && res.body.error) || 'Invalid username or password.';
          loginError.classList.remove('hidden');
        }
      })
      .catch(function () {
        loginError.textContent = 'Network error - could not reach the server.';
        loginError.classList.remove('hidden');
      })
      .finally(function () {
        loginSubmit.disabled = false;
        loginSubmit.textContent = 'Sign in';
      });
  });

  signOutBtn.addEventListener('click', function () {
    clearCreds();
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
    showLogin();
  });

  // On load: if we have stored creds, silently verify them (covers a
  // rotated password) before revealing the dashboard; otherwise show login.
  function startSession() {
    var stored = getCreds();
    if (stored) {
      verify(stored.username, stored.password).then(function (res) {
        if (res.ok) {
          showDashboard();
        } else {
          clearCreds();
          showLogin('Your session is no longer valid - please sign in again.');
        }
      }).catch(function () {
        showLogin('Could not verify your session - please sign in again.');
      });
    } else {
      showLogin();
    }
  }

  // Served by .github/scripts/local-dashboard.js (npm run dashboard)? Then there is no
  // login, runs happen on this computer, and progress is shown while one is running.
  // On the hosted dashboard /api/status doesn't exist, so this falls through to sign-in.
  var wasRunning = false;
  var runState = null; // the local run in progress: { label, params, results: { "plan|file:line|title": status } }
  var lastRunState = null; // the last finished local run, same shape - its results stay on the rows until the next run
  function pollLocalStatus() {
    return fetch('/api/status')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (st) {
        if (!st || !st.local) return false;
        runState = st.running ? st : null;
        lastRunState = st.running ? null : st.lastRun;
        updateRunIcons();
        if (st.running) {
          wasRunning = true;
          setTimeout(pollLocalStatus, 1500);
        } else if (wasRunning) {
          location.reload();
        }
        return true;
      })
      .catch(function () { return false; });
  }

  pollLocalStatus().then(function (local) {
    isLocal = !!local;
    if (local) {
      setCreds('local', 'local');
      signOutBtn.remove();
      document.getElementById('localBadge').classList.remove('hidden');
    }
    startSession();
  });

  var SPINNER_SVG = '<svg class="animate-spin h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">'
    + '<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>'
    + '<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>'
    + '</svg>';

  // params: { project, testFilter, location, title } - see vercel-dashboard/api/trigger.js.
  function triggerRun(params, btn, label) {
    var creds = getCreds();
    if (!creds) {
      showLogin('Please sign in again.');
      return;
    }
    var original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = SPINNER_SVG + '<span>Starting…</span>';
    var body = { username: creds.username, password: creds.password };
    Object.keys(params || {}).forEach(function (k) { if (params[k]) body[k] = params[k]; });
    if (isBaseline(params && params.project)) {
      body.stage = wizardStage;
      body.device = wizardDevice();
      body.env = document.getElementById('baselineEnv').value;
      var pick = document.getElementById('baselineCapturePick').value;
      if (pick) body.capture = pick;
      body.wizard = true; // the server then refuses AWS runs until the migration is marked complete
    }
    fetch('/api/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); })
      .then(function (res) {
        if (res.ok) {
          if (res.body && res.body.local) {
            toast('Running on this computer: ' + label + '. The report appears under Run history when it finishes.', true);
            pollLocalStatus();
          } else {
            toast('Run started: ' + label + '. The report appears under Run history when it finishes (usually a few minutes).', true);
          }
        } else {
          toast('Failed: ' + (res.body && res.body.error ? res.body.error : 'unknown error'), false);
          if (res.body && /username or password/i.test(res.body.error || '')) {
            clearCreds();
            showLogin('Your session is no longer valid - please sign in again.');
          }
        }
      })
      .catch(function (err) { toast('Network error: ' + err, false); })
      .finally(function () {
        btn.disabled = false;
        btn.innerHTML = original;
      });
  }

  // The page reloads itself when a local run finishes, so the chosen environment is kept in sessionStorage.
  // Saved captures of the selected tool, newest first, for "Compare against".
  function loadCaptures() {
    var stage = wizardStage, device = wizardDevice();
    var pick = document.getElementById('baselineCapturePick');
    var keep = pick.value;
    fetch('/api/baseline/captures?site=' + encodeURIComponent(String(viewSite()).replace('baseline-', '')))
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (all) {
        if (stage !== wizardStage || device !== wizardDevice()) return;
        var list = all.filter(function (c) { return (c.stage || 'prod') === stage && c.device === wizardDevice(); });
        pick.innerHTML = '<option value="">Latest On-Prem capture</option>' + list.map(function (c) {
          var when = c.captured_at.slice(0, 16).replace('T', ' ') + ' UTC';
          var text = when + ' · ' + (c.environment === 'aws' ? 'AWS' : 'On-Prem') + (c.label ? ' · ' + c.label : '') + ' (' + c.shot_count + ' pages)';
          return '<option value="' + c.folder + '">' + text.replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }) + '</option>';
        }).join('');
        if (keep) pick.value = keep;
      })
      .catch(function () { /* not the local dashboard: no captures to list */ });
  }
  try { var savedEnv = sessionStorage.getItem('askblue-baseline-env'); if (savedEnv === 'aws' || savedEnv === 'onprem') document.getElementById('baselineEnv').value = savedEnv; } catch (e) { /* storage unavailable */ }
  document.getElementById('baselineEnv').addEventListener('change', function () {
    try { sessionStorage.setItem('askblue-baseline-env', this.value); } catch (e) { /* ignore */ }
  });
  // ---- Environment URLs editor (local dashboard only) ----
  var ENV_SITES = [['medical', 'Medical'], ['dental', 'Dental'], ['vision', 'Vision']];
  var ENV_STAGES = [['staging', 'Staging'], ['prod', 'Production']];
  var envLoaded = false;
  function envInput(g, s, e) { return document.getElementById('envUrl-' + g + '-' + s + '-' + e); }
  function envMessage(text, ok) {
    var m = document.getElementById('envMsg');
    m.textContent = text;
    m.className = 'text-xs ' + (ok === false ? 'text-bad' : ok ? 'text-ok' : 'text-muted');
  }
  function renderEnvTable(all) {
    var t = document.getElementById('envTable');
    t.innerHTML = '';
    ENV_STAGES.forEach(function (g) { renderEnvStage(t, g[0], g[1], all[g[0]] || {}); });
  }
  function renderEnvStage(t, stage, stageName, cfg) {
    t.appendChild(el('h3', 'pt-2 text-sm font-semibold text-navy', stageName));
    var head = el('div', 'grid gap-2 text-xs font-semibold text-navy');
    head.style.gridTemplateColumns = '5rem 1fr 1fr';
    head.appendChild(el('div', '', 'Tool'));
    head.appendChild(el('div', '', 'On-Prem URL'));
    head.appendChild(el('div', '', 'AWS URL'));
    t.appendChild(head);
    ENV_SITES.forEach(function (s) {
      var row = el('div', 'grid gap-2 items-start');
      row.style.gridTemplateColumns = '5rem 1fr 1fr';
      row.appendChild(el('div', 'pt-1.5 font-medium text-navy', s[1]));
      ['onprem', 'aws'].forEach(function (e) {
        var cell = el('div', 'space-y-1');
        var line = el('div', 'flex gap-1');
        var inp = el('input', 'w-full min-w-0 rounded-md border border-rule bg-white px-2 py-1 text-sm font-mono');
        inp.id = 'envUrl-' + stage + '-' + s[0] + '-' + e;
        inp.type = 'url';
        inp.value = (cfg[s[0]] && cfg[s[0]][e]) || '';
        inp.placeholder = e === 'aws' ? 'https://… (not set)' : 'https://…';
        inp.setAttribute('aria-label', stageName + ' ' + s[1] + ' ' + (e === 'aws' ? 'AWS' : 'On-Prem') + ' URL');
        var test = runButton('Test', false);
        var res = el('div', 'text-xs text-muted');
        test.type = 'button';
        test.addEventListener('click', function () {
          res.className = 'text-xs text-muted'; res.textContent = 'Checking…';
          fetch('/api/environments/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: inp.value }) })
            .then(function (r) { return r.json(); })
            .then(function (b) {
              if (b.error && b.httpStatus === undefined) { res.className = 'text-xs text-bad'; res.textContent = b.error; return; }
              res.className = 'text-xs ' + (b.ok ? 'text-ok' : 'text-bad');
              res.textContent = b.ok ? 'Reachable (HTTP ' + b.httpStatus + ', ' + b.host + ')' : (b.httpStatus ? 'HTTP ' + b.httpStatus : 'Unreachable: ' + b.error);
              if (b.certWarning) res.textContent += '. Certificate not verified on this computer (' + b.certWarning + '): usual behind a company proxy, otherwise ask infra to check the certificate chain.';
            })
            .catch(function () { res.className = 'text-xs text-bad'; res.textContent = 'Check failed'; });
        });
        line.appendChild(inp); line.appendChild(test);
        cell.appendChild(line); cell.appendChild(res);
        row.appendChild(cell);
      });
      t.appendChild(row);
    });
  }
  function loadEnvs() {
    if (envLoaded) return;
    envLoaded = true;
    fetch('/api/environments').then(function (r) { return r.json(); }).then(renderEnvTable)
      .catch(function () { envLoaded = false; envMessage('Could not load the saved URLs.', false); });
  }
  document.getElementById('envSave').addEventListener('click', function () {
    var body = {};
    ENV_STAGES.forEach(function (g) {
      body[g[0]] = {};
      ENV_SITES.forEach(function (s) { body[g[0]][s[0]] = { onprem: envInput(g[0], s[0], 'onprem').value, aws: envInput(g[0], s[0], 'aws').value }; });
    });
    envMessage('Saving…');
    fetch('/api/environments', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); })
      .then(function (res) {
        if (!res.ok) { envMessage(res.body.error || 'Save failed.', false); return; }
        renderEnvTable(res.body);
        envMessage('Saved. New runs use these URLs.', true);
      })
      .catch(function () { envMessage('Save failed.', false); });
  });

  // ---- Workers (Admin) ----
  function settingMessage(id, text, ok) {
    var m = document.getElementById(id);
    m.textContent = text;
    m.className = 'text-xs ' + (ok === false ? 'text-bad' : ok ? 'text-ok' : 'text-muted');
  }
  function loadSettings() {
    fetch('/api/settings').then(function (r) {
      if (r.status === 404) throw new Error('stale');
      return r.json();
    }).then(function (cfg) {
      document.getElementById('workersInput').value = cfg.workers || '';
      document.getElementById('showBrowserInput').checked = !!cfg.showBrowser;
      var screens = document.getElementById('mobileScreenInput');
      screens.innerHTML = '';
      (cfg.screens || []).forEach(function (s) {
        var o = el('option', '', s[1] + ' (' + s[0].replace('x', ' × ') + ')');
        o.value = s[0];
        screens.appendChild(o);
      });
      screens.value = cfg.mobileScreen;
      document.getElementById('workersHint').textContent = 'How many tests run at the same time on this computer (' + cfg.cpus + ' CPU cores here; blank = Playwright default of ' + cfg.defaultWorkers + '). The number is ignored while Show browser is ticked (see Headless). Applies to every run started from this dashboard.';
    }).catch(function (e) {
      var msg = e && e.message === 'stale' ? 'The dashboard server is older than this page: stop it (Ctrl+C) and run npm run dashboard again.' : 'Could not load the settings.';
      settingMessage('workersMsg', msg, false);
      settingMessage('headlessMsg', msg, false);
    });
  }
  // Both sections save the same settings file; each reports in its own message line.
  function saveRunSettings(msgId) {
    var raw = document.getElementById('workersInput').value.trim();
    settingMessage(msgId, 'Saving…');
    fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workers: raw === '' ? null : Number(raw), showBrowser: document.getElementById('showBrowserInput').checked, mobileScreen: document.getElementById('mobileScreenInput').value || undefined }) })
      .then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); })
      .then(function (res) {
        if (!res.ok) { settingMessage(msgId, res.body.error || 'Save failed.', false); return; }
        document.getElementById('workersInput').value = res.body.workers || '';
        document.getElementById('showBrowserInput').checked = !!res.body.showBrowser;
        if (msgId === 'screenMsg') { settingMessage(msgId, 'Saved. Capture the mobile baselines again to use this size.', true); return; }
        settingMessage(msgId, res.body.showBrowser ? 'Saved. New runs show the browser, one test at a time.' : msgId === 'headlessMsg' ? 'Saved. New runs are headless (no browser window).' : res.body.workers ? 'Saved. New runs use ' + res.body.workers + ' worker' + (res.body.workers === 1 ? '' : 's') + '.' : 'Saved. New runs use the Playwright default.', true);
      })
      .catch(function () { settingMessage(msgId, 'Save failed.', false); });
  }
  document.getElementById('workersSave').addEventListener('click', function () { saveRunSettings('workersMsg'); });
  document.getElementById('screenSave').addEventListener('click', function () { saveRunSettings('screenMsg'); });
  document.getElementById('headlessSave').addEventListener('click', function () { saveRunSettings('headlessMsg'); });

  var SITES = [['', 'Overview'], ['wizard', 'Desktop'], ['wizard-mobile', 'Mobile'], ['medical', 'Medical'], ['dental', 'Dental'], ['vision', 'Vision'],
    ['admin', 'Admin']];
  var isLocal = false; // migration runs need a local runner (on-prem is not reachable from the hosted dashboard)
  function isBaseline(p) { return !!p && p.indexOf('baseline-') === 0; }
  var SITE_TAGS = { '@Medical': 1, '@Dental': 1, '@Vision': 1 };
  var GROUP_LABELS = {
    '@Design2027': '2027 design', '@DesignPdf': 'Results PDF vs Figma', '@Regression': 'Defect regression',
    '@RecommendationFlow': 'Recommendation logic', '@Rates': 'Premium rates',
  };
  var catalog = [];
  // The open page: '' is the Overview, otherwise a site. Kept in the URL hash so a reload stays on it.
  var site = SITES.some(function (s) { return s[0] && s[0] === location.hash.slice(1); }) ? location.hash.slice(1) : '';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function runButton(text, primary) {
    return el('button', primary
      ? 'shrink-0 inline-flex items-center gap-1 rounded-lg bg-brand-pale/60 px-3 py-1.5 text-xs font-medium text-navy ring-1 ring-inset ring-brand/25 hover:bg-brand-pale disabled:opacity-50 disabled:cursor-not-allowed'
      : 'shrink-0 inline-flex items-center gap-1 rounded-md bg-canvas px-2.5 py-1 text-xs font-medium text-navy ring-1 ring-inset ring-rule hover:bg-brand-pale disabled:opacity-60 disabled:cursor-not-allowed', text);
  }
  // The wizard's tests belong to the baseline-* projects, shown under the tool's own name.
  function siteName(p) { if (isBaseline(p)) p = p.slice('baseline-'.length); return (SITES.filter(function (s) { return s[0] === p; })[0] || [p, p])[1]; }
  var wizardPlan = null; // the tool selected in AWS Migration Tests, once that page has loaded
  var wizardStage = 'staging';
  // AWS Migration Tests has a page for each screen size.
  function isWizard(s) { return s === 'wizard' || s === 'wizard-mobile'; }
  function wizardDevice() { return site === 'wizard-mobile' ? 'phone' : 'desktop'; }
  // The site whose tests are listed: the open page, or in AWS Migration Tests the selected tool's baseline tests.
  function viewSite() { return !isWizard(site) ? site : wizardPlan ? 'baseline-' + wizardPlan : ''; }
  function toolName() { return siteName(isWizard(site) ? wizardPlan : site) + (site === 'wizard-mobile' ? ' mobile' : ''); }
  function inSite(t) { return !viewSite() || (t.plan === viewSite() && (!isWizard(site) || t.device === wizardDevice())); }

  var FUNCTIONAL_SITES = ['medical', 'dental', 'vision'];
  var NAV_OPEN_KEY = 'askblue-dashboard-functional-open';
  var NAV_GROUPS = [
    { id: 'migrationNav', title: 'AWS Migration Tests', sites: ['wizard', 'wizard-mobile'], key: 'askblue-dashboard-migration-open' },
    { id: 'functionalNav', title: 'Functional Test Cases', sites: FUNCTIONAL_SITES, key: NAV_OPEN_KEY },
  ];
  NAV_GROUPS.forEach(function (g) {
    try { g.open = sessionStorage.getItem(g.key) !== 'false'; } catch (e) { g.open = true; }
  });

  function navButton(s) {
    var b = el('button', 'tab-btn' + (site === s[0] ? ' active' : ''), s[1]);
    if (s[0] && s[0] !== 'admin' && !isWizard(s[0]) && catalog.length) b.appendChild(el('span', 'tab-count', String(catalog.filter(function (t) { return t.plan === s[0]; }).length)));
    if (site === s[0]) b.setAttribute('aria-current', 'page');
    b.addEventListener('click', function () {
      site = s[0];
      history.replaceState(null, '', site ? '#' + site : location.pathname + location.search);
      document.getElementById('testSearch').value = '';
      render();
      window.scrollTo(0, 0);
    });
    return b;
  }

  function renderNav() {
    var nav = document.getElementById('sidebar');
    nav.innerHTML = '';
    var made = {};
    SITES.forEach(function (s) {
      if ((s[0] === 'admin' || isWizard(s[0])) && !isLocal) return; // migration runs and settings need the local dashboard
      var group = NAV_GROUPS.filter(function (g) { return g.sites.indexOf(s[0]) !== -1; })[0];
      if (!group) { nav.appendChild(navButton(s)); return; }
      if (!made[group.id]) {
        var toggle = el('button', 'tab-btn nav-toggle' + (!group.open && group.sites.indexOf(site) !== -1 ? ' active' : ''), group.title);
        toggle.type = 'button';
        toggle.setAttribute('aria-expanded', String(group.open));
        toggle.setAttribute('aria-controls', group.id);
        var chevron = el('span', 'nav-chevron', '▶');
        chevron.setAttribute('aria-hidden', 'true');
        toggle.appendChild(chevron);
        toggle.addEventListener('click', function () {
          group.open = !group.open;
          try { sessionStorage.setItem(group.key, String(group.open)); } catch (e) { /* storage unavailable */ }
          renderNav();
          nav.querySelector('[aria-controls="' + group.id + '"]').focus();
        });
        nav.appendChild(toggle);
        made[group.id] = el('div', 'nav-children');
        made[group.id].id = group.id;
        made[group.id].hidden = !group.open;
        nav.appendChild(made[group.id]);
      }
      made[group.id].appendChild(navButton(s));
    });
  }

  function showHistory(key) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-site-history]'), function (e) {
      e.classList.toggle('hidden', e.getAttribute('data-site-history') !== key);
      // Only the wizard's current stage is listed.
      var rows = e.querySelectorAll('tr[data-stage]'), shown = 0;
      Array.prototype.forEach.call(rows, function (r) {
        var other = r.getAttribute('data-stage') !== wizardStage || r.getAttribute('data-device') !== wizardDevice();
        r.classList.toggle('hidden', other);
        if (!other) shown++;
      });
      var empty = e.querySelector('[data-stage-empty]');
      if (empty) empty.classList.toggle('hidden', !rows.length || !!shown);
    });
  }

  function renderPage() {
    var count = catalog.filter(inSite).length;
    document.getElementById('pageHeading').textContent = site ? siteName(site) : 'Overview';
    document.getElementById('pageSub').textContent = site
      ? (catalog.length ? count + ' test' + (count === 1 ? '' : 's') + ' on the ' + siteName(site) + ' site.' : '')
      : 'Latest results, run history and suite-wide runs across Medical, Dental and Vision.';
    var admin = site === 'admin' && isLocal;
    if (admin) document.getElementById('pageSub').textContent = 'Settings for runs on this computer: environment URLs and the number of workers.';
    document.getElementById('adminPanel').classList.toggle('hidden', !admin);
    var wizard = isWizard(site) && isLocal;
    document.getElementById('pageHead').classList.toggle('hidden', wizard);
    document.getElementById('wizardPanel').classList.toggle('hidden', !wizard);
    if (wizard) window.AskBlueWizard.show(wizardDevice());
    Array.prototype.forEach.call(document.querySelectorAll('[data-overview]'), function (e) { e.classList.toggle('hidden', !!site); });
    if (admin) { loadEnvs(); loadSettings(); }
    renderRunSection();
  }

  function renderRunSection() {
    var view = viewSite(), wizard = isWizard(site);
    document.getElementById('runSection').classList.toggle('hidden', site === 'admin' || (wizard && !view));
    document.getElementById('runTestsHeading').textContent = !view ? 'Run tests' : 'Run ' + toolName() + ' tests';
    document.getElementById('baselineControls').classList.toggle('hidden', !isBaseline(view));
    if (isBaseline(view)) loadCaptures();
    Array.prototype.forEach.call(document.querySelectorAll('[data-site-only]'), function (e) { e.classList.toggle('hidden', !view); });
    showHistory(view);
  }

  function showWizardPlan(plan, stage) {
    if (!isWizard(site)) return; // the wizard finished loading after another page was opened
    if (plan !== wizardPlan || stage !== wizardStage) {
      wizardPlan = plan;
      wizardStage = stage;
      document.getElementById('testSearch').value = '';
      document.getElementById('baselineCapturePick').value = '';
    }
    renderRunSection(); renderGroups(); renderList();
  }

  function renderGroups() {
    var site = viewSite();
    var runAll = document.getElementById('runAllBtn');
    runAll.innerHTML = site ? '▶ Run all ' + toolName() + ' tests' : '▶ Run full regression suite';
    var chips = document.getElementById('groupChips');
    chips.innerHTML = '';
    var counts = {};
    catalog.filter(inSite).forEach(function (t) {
      t.tags.forEach(function (tag) { if (!SITE_TAGS[tag] && !/^@DSN-[0-9]+$/.test(tag)) counts[tag] = (counts[tag] || 0) + 1; });
    });
    Object.keys(counts).filter(function (tag) { return GROUP_LABELS[tag] || counts[tag] >= 5; })
      .sort(function (a, b) { return counts[b] - counts[a]; })
      .forEach(function (tag) {
        var label = (GROUP_LABELS[tag] || tag) + (site ? '' : ' - all sites');
        var b = runButton('▶ ' + (GROUP_LABELS[tag] || tag) + ' (' + counts[tag] + ')', true);
        b.title = 'Run every ' + tag + ' test' + (site ? ' on ' + siteName(site) : ' on all sites');
        b.addEventListener('click', function () { triggerRun({ project: site, testFilter: tag }, b, label + (site ? ' on ' + siteName(site) : '')); });
        chips.appendChild(b);
      });
  }

  // Spec files the user has opened, by "plan|file"; files start collapsed. Kept for the session so the
  // reload after a local run finishes doesn't close them.
  var EXPANDED_KEY = 'askblue-dashboard-expanded';
  var expanded = {};
  try { expanded = JSON.parse(sessionStorage.getItem(EXPANDED_KEY) || '{}') || {}; } catch (e) { expanded = {}; }

  function renderList() {
    var q = document.getElementById('testSearch').value.trim().toLowerCase();
    var menu = document.getElementById('testMenu');
    menu.innerHTML = '';
    if (!viewSite()) { updateRunIcons(); return; } // the Overview has no test list
    var shown = catalog.filter(function (t) {
      return inSite(t) && (!q || (t.title + ' ' + t.describe + ' ' + t.tags.join(' ') + ' ' + t.file).toLowerCase().indexOf(q) >= 0);
    });
    document.getElementById('testCount').textContent = shown.length + ' test' + (shown.length === 1 ? '' : 's') + (q ? ' match "' + q + '"' : '');
    var sharedLocation = {};
    catalog.forEach(function (t) { var k = t.project + '|' + t.location; sharedLocation[k] = (sharedLocation[k] || 0) + 1; });

    var byFile = {};
    // One site per page, so group by file alone.
    shown.forEach(function (t) { (byFile[t.file] = byFile[t.file] || []).push(t); });
    Object.keys(byFile).forEach(function (key, i) {
      var tests = byFile[key];
      var fileKey = tests[0].plan + '|' + key;
      var open = !!(q || expanded[fileKey]); // a search opens every file with a match
      var group = el('div', 'rounded-lg border border-rule overflow-hidden');
      group.setAttribute('data-file-key', fileKey);
      group._tests = tests;
      var head = el('div', 'flex items-center justify-between gap-2 pr-3' + (open ? ' bg-canvas' : ''));
      var toggle = el('button', 'flex-1 min-w-0 flex items-center gap-2 px-3 py-2.5 text-left hover:text-brand');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-controls', 'file-tests-' + i);
      var chevron = el('span', 'shrink-0 inline-flex text-brand transition-transform' + (open ? ' rotate-90' : ''));
      chevron.innerHTML = '<svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.17 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd"/></svg>';
      toggle.appendChild(chevron);
      toggle.appendChild(el('h3', 'text-sm font-semibold text-navy truncate', key));
      toggle.appendChild(el('span', 'shrink-0 text-xs text-muted', tests.length + ' test' + (tests.length === 1 ? '' : 's') + (q ? ' match' + (tests.length === 1 ? 'es' : '') : '')));
      toggle.addEventListener('click', function () {
        if (open) delete expanded[fileKey]; else expanded[fileKey] = true;
        try { sessionStorage.setItem(EXPANDED_KEY, JSON.stringify(expanded)); } catch (e) { /* not kept; fine */ }
        renderList();
      });
      head.appendChild(toggle);
      var headActions = el('div', 'shrink-0 flex items-center gap-2');
      headActions.appendChild(el('span', 'file-icon inline-flex items-center text-sm'));
      var fileBtn = runButton('▶ Run file (' + tests.length + ')');
      fileBtn.classList.add('file-run');
      fileBtn.addEventListener('click', function () { triggerRun({ project: tests[0].plan, location: tests[0].file }, fileBtn, tests[0].file + ' on ' + siteName(tests[0].plan)); });
      if (!q) headActions.appendChild(fileBtn);
      head.appendChild(headActions);
      group.appendChild(head);
      var body = el('div', 'border-t border-rule divide-y divide-rule' + (open ? '' : ' hidden'));
      body.id = 'file-tests-' + i;
      group.appendChild(body);
      tests.forEach(function (t) {
        var row = el('div', 'flex items-center justify-between gap-3 pl-8 pr-3 py-2 hover:bg-canvas');
        row.setAttribute('data-test-key', testKey(t));
        row._test = t;
        var text = el('div', 'min-w-0');
        text.appendChild(el('div', 'text-sm text-ink truncate', (t.describe ? t.describe + ' › ' : '') + t.title));
        text.lastChild.title = t.title;
        text.appendChild(el('div', 'text-xs text-muted truncate', t.tags.filter(function (g) { return !SITE_TAGS[g]; }).join(' ') + '  ·  ' + t.location));
        var btn = runButton('▶ Run');
        btn.addEventListener('click', function () {
          var params = { project: t.plan, location: t.location };
          if (t.device) params.device = t.device;
          if (sharedLocation[t.project + '|' + t.location] > 1) params.title = t.title;
          triggerRun(params, btn, '"' + t.title + '" on ' + siteName(t.plan));
        });
        var actions = el('div', 'shrink-0 flex items-center gap-2');
        actions.appendChild(el('span', 'run-icon inline-flex items-center text-sm'));
        actions.appendChild(btn);
        row.appendChild(text);
        row.appendChild(actions);
        body.appendChild(row);
      });
      menu.appendChild(group);
    });
    if (!shown.length) menu.appendChild(el('p', 'text-sm text-muted', 'No tests match.'));
    updateRunIcons();
  }

  // Is catalog test t part of the run started with these params? (Mirrors the Playwright filters.)
  function inRun(t, p) {
    if (p.project && t.plan !== p.project) return false;
    if (p.device && t.device !== p.device) return false;
    if (p.location && (p.location.indexOf(':') >= 0 ? t.location !== p.location : t.file !== p.location)) return false;
    if (p.testFilter && t.tags.indexOf(p.testFilter) < 0) return false;
    if (p.title && t.title !== p.title) return false;
    return true;
  }
  function testKey(t) { return t.project + '|' + t.location + '|' + t.title; }

  var RUN_ICONS = {
    passed: '<span class="text-ok" title="Passed">✓</span>',
    failed: '<span class="text-bad" title="Failed">✗</span>',
    flaky: '<span class="text-warn" title="Flaky">⚠</span>',
    skipped: '<span class="text-muted" title="Skipped">–</span>',
  };

  // Spinner on every test in the running local run, then its result as it finishes.
  function updateRunIcons() {
    var state = runState || lastRunState;
    var counts = { total: 0, done: 0, passed: 0, failed: 0, skipped: 0, flaky: 0 };
    catalog.forEach(function (t) {
      if (!state || !inRun(t, state.params || {})) return;
      counts.total++;
      var status = (state.results || {})[testKey(t)];
      if (status) { counts.done++; counts[status]++; }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-test-key]'), function (row) {
      var t = row._test;
      var icon = row.querySelector('.run-icon');
      var btn = row.querySelector('button');
      var included = state && inRun(t, state.params || {});
      var status = included ? (state.results || {})[testKey(t)] : null;
      var running = included && runState && !status;
      // A running test's Run button turns into a disabled spinner; it comes back when the test finishes.
      btn.disabled = !!runState;
      btn.innerHTML = running ? SPINNER_SVG + '<span>Running</span>' : '▶ Run';
      btn.title = running ? 'This test is running' : runState ? 'A run is already in progress' : '';
      icon.innerHTML = status ? RUN_ICONS[status] : '';
    });
    // Collapsed files still show how their tests are doing: a spinner while any is running, then the worst result.
    Array.prototype.forEach.call(document.querySelectorAll('[data-file-key]'), function (group) {
      var statuses = [], running = false;
      group._tests.forEach(function (t) {
        if (!state || !inRun(t, state.params || {})) return;
        var status = (state.results || {})[testKey(t)];
        if (status) statuses.push(status);
        else if (runState) running = true;
      });
      var worst = ['failed', 'flaky', 'passed', 'skipped'].filter(function (st) { return statuses.indexOf(st) >= 0; })[0];
      group.querySelector('.file-icon').innerHTML = running ? '<span class="text-brand" title="Running">' + SPINNER_SVG + '</span>' : worst ? RUN_ICONS[worst] : '';
    });
    // Only one local run at a time: every other Run button waits until it finishes.
    Array.prototype.forEach.call(document.querySelectorAll('#runAllBtn, #groupChips button, #testMenu .file-run'), function (b) {
      if (b.dataset.idleTitle == null) b.dataset.idleTitle = b.title || '';
      b.disabled = !!runState;
      b.title = runState ? 'A run is already in progress' : b.dataset.idleTitle;
    });
    var tally = '  ·  ' + counts.done + '/' + counts.total + ' done'
      + (counts.passed ? '  ·  ' + counts.passed + ' passed' : '') + (counts.failed ? '  ·  ' + counts.failed + ' failed' : '')
      + (counts.skipped ? '  ·  ' + counts.skipped + ' skipped' : '');
    var msg = document.getElementById('statusMsg');
    if (runState) msg.textContent = '⏳ Running on this computer: ' + runState.label + tally;
    else if (lastRunState) msg.textContent = 'Last run: ' + lastRunState.label + tally;
    msg.classList.toggle('hidden', !msg.textContent);
    updateRunModal(counts);
  }

  // Full-screen progress while a local run is in progress: counts, a progress bar and a Stop button.
  var elapsedTimer = null;
  function formatElapsed(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(r).padStart(2, '0');
  }
  function tickElapsed() {
    if (runState && runState.startedAt) document.getElementById('runModalElapsed').textContent = formatElapsed(Date.now() - new Date(runState.startedAt).getTime());
  }
  function updateRunModal(counts) {
    var modal = document.getElementById('runModal');
    var show = !!runState; // runState is only ever set from the local dashboard's /api/status
    modal.classList.toggle('hidden', !show);
    document.body.classList.toggle('overflow-hidden', show);
    if (!show) { clearInterval(elapsedTimer); elapsedTimer = null; return; }
    var pct = counts.total ? Math.min(100, Math.round(counts.done / counts.total * 100)) : 0;
    document.getElementById('runModalLabel').textContent = runState.label;
    document.getElementById('runModalDone').textContent = counts.total ? counts.done + ' of ' + counts.total + ' tests done' : counts.done + ' tests done';
    document.getElementById('runModalPct').textContent = counts.total ? pct + '%' : '';
    document.getElementById('runModalFill').style.width = (counts.total ? pct : 8) + '%';
    document.getElementById('runModalBar').setAttribute('aria-valuenow', String(pct));
    document.getElementById('runModalPassed').textContent = counts.passed;
    document.getElementById('runModalFailed').textContent = counts.failed;
    document.getElementById('runModalFlaky').textContent = counts.flaky;
    document.getElementById('runModalSkipped').textContent = counts.skipped;
    document.getElementById('runModalLeft').textContent = Math.max(0, counts.total - counts.done);
    document.getElementById('runModalNow').textContent = runState.lastLine || '';
    var stop = document.getElementById('runModalStop');
    stop.disabled = !!runState.stopping;
    stop.textContent = runState.stopping ? 'Stopping…' : '■ Stop tests';
    document.getElementById('runModalTitle').textContent = runState.stopping ? 'Stopping the run' : 'Tests are running';
    tickElapsed();
    if (!elapsedTimer) elapsedTimer = setInterval(tickElapsed, 1000);
  }
  document.getElementById('runModalStop').addEventListener('click', function () {
    var btn = this;
    btn.disabled = true;
    btn.textContent = 'Stopping…';
    fetch('/api/stop', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.json().then(function (b) { return { ok: r.ok, status: r.status, body: b }; }); })
      .then(function (res) {
        if (!res.ok) {
          toast(res.status === 404 ? 'The dashboard server is older than this page: restart npm run dashboard.' : (res.body.error || 'Could not stop the run.'), false);
          btn.disabled = false; btn.textContent = '■ Stop tests';
          return;
        }
        pollLocalStatus();
      })
      .catch(function () { toast('Could not reach the dashboard to stop the run.', false); btn.disabled = false; btn.textContent = '■ Stop tests'; });
  });

  function render() { renderNav(); renderPage(); renderGroups(); renderList(); }

  // Edit the name of a migration run in the run history (saved with the run; a capture run's name is its capture label too).
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-rename-run]');
    if (!b) return;
    var next = window.prompt('Name for this run (leave empty to clear it):', b.getAttribute('data-run-name') || '');
    if (next === null) return;
    next = next.trim();
    if (next.length > 80) { toast('The name can be at most 80 characters.', false); return; }
    fetch('/api/runs/rename', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dir: b.getAttribute('data-rename-run'), name: next }) })
      .then(function (r) { return r.json().then(function (body) { return { ok: r.ok, status: r.status, body: body }; }); })
      .then(function (res) {
        if (!res.ok) { toast(res.status === 404 && !res.body.error ? 'The dashboard server is older than this page: restart npm run dashboard.' : (res.body.error || 'Could not rename the run.'), false); return; }
        b.setAttribute('data-run-name', res.body.name);
        var cell = b.parentNode.querySelector('.run-name');
        cell.textContent = res.body.name;
        if (!res.body.name) { var dash = document.createElement('span'); dash.className = 'text-muted'; dash.textContent = '—'; cell.textContent = ''; cell.appendChild(dash); }
      })
      .catch(function () { toast('Could not rename the run.', false); });
  });
  window.AskBlueWizard.init({ root: document.getElementById('wizardPanel'), onRunStarted: pollLocalStatus, onPlanShown: showWizardPlan });
  document.getElementById('adminLink').addEventListener('click', function (e) {
    e.preventDefault();
    site = 'admin';
    history.replaceState(null, '', '#admin');
    render();
    window.scrollTo(0, 0);
  });
  document.getElementById('runAllBtn').addEventListener('click', function () {
    triggerRun({ project: viewSite() }, this, viewSite() ? 'all ' + siteName(viewSite()) + ' tests' : 'full regression suite');
  });
  document.getElementById('testSearch').addEventListener('input', renderList);

  function loadTestMenu() {
    fetch('test-catalog.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        // Older catalogs had one "tag" string; newer ones a "tags" array plus location.
        catalog = data.map(function (t) {
          return {
            title: t.title, describe: t.describe || '', tags: t.tags || (t.tag ? [t.tag] : []),
            plan: t.plan, project: t.project || t.plan, device: t.device, file: t.file, location: t.location || t.file,
          };
        });
        render();
      })
      .catch(function () {
        document.getElementById('testMenu').innerHTML = '<p class="text-sm text-muted">Test catalog unavailable.</p>';
      });
  }
})();
</script>

</body>
</html>
`;

for (const f of ['wizard.js', 'wizard.css']) fs.copyFileSync(path.join(__dirname, 'wizard', f), path.join(pagesDir, f));
fs.writeFileSync(path.join(pagesDir, 'index.html'), html);
console.log(`Dashboard rebuilt with ${runDirs.length} run(s).`);
