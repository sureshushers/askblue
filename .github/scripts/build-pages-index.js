#!/usr/bin/env node
// Rebuilds gh-pages/index.html: a dashboard summarizing every published run
// (status, duration, pass rate) plus a token-gated panel to trigger new runs.
//
// Usage: node build-pages-index.js <pagesDir> <newRunDir> <sha> <ref> <runId> <statsFile>
const fs = require('fs');
const path = require('path');

const [, , pagesDir, newRunDir, sha, ref, runId, statsFile] = process.argv;

const runsRoot = path.join(pagesDir, 'runs');
fs.mkdirSync(runsRoot, { recursive: true });

function readStats() {
    if (!statsFile || !fs.existsSync(statsFile)) return null;
    try {
        const { stats } = JSON.parse(fs.readFileSync(statsFile, 'utf8'));
        return stats || null;
    } catch {
        return null;
    }
}

function statusFromStats(stats) {
    if (!stats) return 'unknown';
    if (stats.unexpected > 0) return 'failed';
    if (stats.flaky > 0) return 'flaky';
    return 'passed';
}

if (newRunDir) {
    const stats = readStats();
    const meta = {
        dir: path.basename(newRunDir),
        sha: (sha || '').slice(0, 7),
        ref: ref || '',
        runId: runId || '',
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
            // ignore unreadable metadata, still list the run by folder name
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
    passed: { label: 'Passed', dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30' },
    failed: { label: 'Failed', dot: 'bg-rose-500', pill: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/30' },
    flaky: { label: 'Flaky', dot: 'bg-amber-500', pill: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30' },
    unknown: { label: 'Unknown', dot: 'bg-slate-400', pill: 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-400 dark:ring-slate-500/30' },
};

function statusPill(status) {
    const s = STATUS_STYLES[status] || STATUS_STYLES.unknown;
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${s.pill}"><span class="h-1.5 w-1.5 rounded-full ${s.dot}"></span>${s.label}</span>`;
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const historyRows = runs
    .map((r) => {
        const counts = r.stats
            ? `<span class="text-emerald-600 dark:text-emerald-400">${r.stats.passed}✓</span>${r.stats.failed ? ` <span class="text-rose-600 dark:text-rose-400">${r.stats.failed}✗</span>` : ''}${r.stats.flaky ? ` <span class="text-amber-600 dark:text-amber-400">${r.stats.flaky}⚠</span>` : ''}`
            : '—';
        return `
        <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50">
          <td class="py-3 pl-4 pr-2">${statusPill(r.status)}</td>
          <td class="py-3 px-2 font-mono text-xs text-slate-500 dark:text-slate-400">#${escapeHtml(r.dir.split('-')[0])}</td>
          <td class="py-3 px-2 text-slate-700 dark:text-slate-300">${escapeHtml(r.ref) || '—'}</td>
          <td class="py-3 px-2 font-mono text-xs text-slate-500 dark:text-slate-400">${escapeHtml(r.sha) || '—'}</td>
          <td class="py-3 px-2 text-slate-500 dark:text-slate-400">${counts}</td>
          <td class="py-3 px-2 text-slate-500 dark:text-slate-400">${formatDuration(r.stats && r.stats.durationMs)}</td>
          <td class="py-3 px-2 text-slate-500 dark:text-slate-400 whitespace-nowrap">${formatDate(r.timestamp)}</td>
          <td class="py-3 pl-2 pr-4 text-right">
            <a href="runs/${encodeURIComponent(r.dir)}/index.html" target="_blank" rel="noopener" class="inline-flex items-center gap-1 rounded-md bg-slate-900 dark:bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-white dark:text-slate-900 hover:bg-slate-700 dark:hover:bg-white">View report</a>
          </td>
        </tr>`;
    })
    .join('\n');

const heroStatus = latest ? STATUS_STYLES[latest.status] || STATUS_STYLES.unknown : STATUS_STYLES.unknown;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AskBlue Test Reports</title>
<script src="https://cdn.tailwindcss.com"></script>
<style>
  body { font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  .toast { transition: opacity .2s ease, transform .2s ease; }
</style>
</head>
<body class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">

  <header class="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur sticky top-0 z-10">
    <div class="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <span class="text-xl">🩺</span>
        <span class="font-semibold tracking-tight">AskBlue Test Reports</span>
      </div>
      <div class="flex items-center gap-4">
        <span id="localBadge" class="hidden rounded-full bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 ring-1 ring-inset ring-emerald-600/20">Local - runs on this computer</span>
        <a href="https://github.com/sureshushers/askblue/actions" target="_blank" rel="noopener" class="text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">GitHub Actions ↗</a>
        <button id="signOutBtn" class="hidden text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">Sign out</button>
      </div>
    </div>
  </header>

  <div id="loginGate" class="mx-auto max-w-sm px-4 py-16 sm:py-24">
    <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6">
      <h1 class="font-semibold text-lg">Sign in</h1>
      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Sign in to view test reports and trigger runs.</p>
      <form id="loginForm" class="mt-4 space-y-3">
        <div>
          <label class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1" for="loginUsername">Username</label>
          <input id="loginUsername" type="text" autocomplete="username" class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1" for="loginPassword">Password</label>
          <input id="loginPassword" type="password" autocomplete="current-password" class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <p id="loginError" class="hidden text-sm text-rose-600 dark:text-rose-400"></p>
        <button type="submit" id="loginSubmit" class="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">Sign in</button>
      </form>
    </div>
  </div>

  <main id="dashboardApp" class="hidden mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">

    <section class="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <div class="sm:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div class="text-xs font-medium uppercase tracking-wide text-slate-400">Latest run</div>
        <div class="mt-2 flex items-center gap-3">
          <span class="h-3 w-3 rounded-full ${heroStatus.dot}"></span>
          <span class="text-2xl font-semibold">${heroStatus.label}</span>
        </div>
        <div class="mt-2 text-sm text-slate-500 dark:text-slate-400">${latest ? `Run #${escapeHtml(latest.dir.split('-')[0])} on ${escapeHtml(latest.ref) || 'unknown branch'} · ${formatDate(latest.timestamp)}` : 'No runs yet'}</div>
        ${latest ? `<a href="runs/${encodeURIComponent(latest.dir)}/index.html" target="_blank" rel="noopener" class="mt-4 inline-flex items-center gap-1 rounded-md bg-slate-900 dark:bg-slate-100 px-3 py-1.5 text-sm font-medium text-white dark:text-slate-900 hover:bg-slate-700 dark:hover:bg-white">View latest report</a>` : ''}
      </div>
      <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div class="text-xs font-medium uppercase tracking-wide text-slate-400">Pass rate</div>
        <div class="mt-2 text-2xl font-semibold">${passRate == null ? '—' : `${passRate}%`}</div>
        <div class="mt-1 text-sm text-slate-500 dark:text-slate-400">across ${runsWithStats.length} run(s)</div>
      </div>
      <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div class="text-xs font-medium uppercase tracking-wide text-slate-400">Total runs</div>
        <div class="mt-2 text-2xl font-semibold">${totalRuns}</div>
        <div class="mt-1 text-sm text-slate-500 dark:text-slate-400">last ${formatDuration(latest && latest.stats && latest.stats.durationMs)}</div>
      </div>
    </section>

    <section class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <h2 class="font-semibold">Run tests</h2>
      </div>
      <div class="p-5 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center gap-3">
          <div id="siteTabs" class="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 text-sm" role="tablist" aria-label="Site"></div>
          <input id="testSearch" type="search" placeholder="Search tests or tags, e.g. DSN-42, @Rates" aria-label="Search tests"
            class="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="runAllBtn" class="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed">
            ▶ Run full regression suite
          </button>
          <div id="groupChips" class="flex flex-wrap gap-2"></div>
        </div>
        <div id="testCount" class="text-xs text-slate-500 dark:text-slate-400"></div>
        <div id="testMenu" class="max-h-[32rem] overflow-y-auto space-y-4 pr-1"></div>
        <p id="statusMsg" class="text-sm text-slate-500 dark:text-slate-400 min-h-[1.25rem]"></p>
      </div>
    </section>

    <section class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <h2 class="font-semibold">Run history</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-left text-xs font-medium uppercase tracking-wide text-slate-400 border-b border-slate-100 dark:border-slate-800">
              <th class="py-2.5 pl-4 pr-2">Status</th>
              <th class="py-2.5 px-2">Run</th>
              <th class="py-2.5 px-2">Branch</th>
              <th class="py-2.5 px-2">Commit</th>
              <th class="py-2.5 px-2">Tests</th>
              <th class="py-2.5 px-2">Duration</th>
              <th class="py-2.5 px-2">Date</th>
              <th class="py-2.5 pl-2 pr-4"></th>
            </tr>
          </thead>
          <tbody>
${historyRows || '<tr><td colspan="8" class="py-8 text-center text-slate-400">No runs yet.</td></tr>'}
          </tbody>
        </table>
      </div>
    </section>

  </main>

  <div id="toast" class="toast fixed bottom-6 right-6 max-w-sm rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-3 text-sm shadow-lg opacity-0 translate-y-2 pointer-events-none"></div>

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
    el.classList.toggle('bg-rose-600', !ok);
    el.classList.toggle('dark:bg-rose-600', !ok);
    el.classList.toggle('bg-slate-900', ok);
    el.classList.toggle('dark:bg-slate-100', ok);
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
          setTimeout(pollLocalStatus, 3000);
        } else if (wasRunning) {
          location.reload();
        }
        return true;
      })
      .catch(function () { return false; });
  }

  pollLocalStatus().then(function (local) {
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

  var SITES = [['', 'All sites'], ['medical', 'Medical'], ['dental', 'Dental'], ['vision', 'Vision']];
  var SITE_TAGS = { '@Medical': 1, '@Dental': 1, '@Vision': 1 };
  var GROUP_LABELS = {
    '@Design2027': '2027 design', '@DesignPdf': 'Results PDF vs Figma', '@Regression': 'Defect regression',
    '@RecommendationFlow': 'Recommendation logic', '@Rates': 'Premium rates',
  };
  var catalog = [];
  var site = '';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function runButton(text, primary) {
    return el('button', primary
      ? 'shrink-0 inline-flex items-center gap-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300 ring-1 ring-inset ring-indigo-600/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed'
      : 'shrink-0 inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-60 disabled:cursor-not-allowed', text);
  }
  function siteName(p) { return (SITES.filter(function (s) { return s[0] === p; })[0] || [p, p])[1]; }
  function inSite(t) { return !site || t.plan === site; }

  function renderTabs() {
    var tabs = document.getElementById('siteTabs');
    tabs.innerHTML = '';
    SITES.forEach(function (s) {
      var count = catalog.filter(function (t) { return !s[0] || t.plan === s[0]; }).length;
      var b = el('button', 'rounded-md px-3 py-1.5 font-medium ' + (site === s[0]
        ? 'bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-white'
        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'), s[1] + ' (' + count + ')');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', site === s[0] ? 'true' : 'false');
      b.addEventListener('click', function () { site = s[0]; render(); });
      tabs.appendChild(b);
    });
  }

  function renderGroups() {
    var runAll = document.getElementById('runAllBtn');
    runAll.innerHTML = site ? '▶ Run all ' + siteName(site) + ' tests' : '▶ Run full regression suite';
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

  function renderList() {
    var q = document.getElementById('testSearch').value.trim().toLowerCase();
    var menu = document.getElementById('testMenu');
    menu.innerHTML = '';
    var shown = catalog.filter(function (t) {
      return inSite(t) && (!q || (t.title + ' ' + t.describe + ' ' + t.tags.join(' ') + ' ' + t.file).toLowerCase().indexOf(q) >= 0);
    });
    document.getElementById('testCount').textContent = shown.length + ' test' + (shown.length === 1 ? '' : 's') + (q ? ' match "' + q + '"' : '');
    var sharedLocation = {};
    catalog.forEach(function (t) { var k = t.plan + '|' + t.location; sharedLocation[k] = (sharedLocation[k] || 0) + 1; });

    var byFile = {};
    shown.forEach(function (t) { (byFile[t.plan + ' · ' + t.file] = byFile[t.plan + ' · ' + t.file] || []).push(t); });
    Object.keys(byFile).forEach(function (key) {
      var tests = byFile[key];
      var group = el('div', 'space-y-1.5');
      var head = el('div', 'flex items-center justify-between gap-2');
      head.appendChild(el('h3', 'text-xs font-semibold uppercase tracking-wide text-slate-400', key));
      var fileBtn = runButton('▶ Run file (' + tests.length + ')');
      fileBtn.addEventListener('click', function () { triggerRun({ project: tests[0].plan, location: tests[0].file }, fileBtn, tests[0].file + ' on ' + siteName(tests[0].plan)); });
      if (!q) head.appendChild(fileBtn);
      group.appendChild(head);
      tests.forEach(function (t) {
        var row = el('div', 'flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2');
        row.setAttribute('data-test-key', testKey(t));
        row._test = t;
        var text = el('div', 'min-w-0');
        text.appendChild(el('div', 'text-sm text-slate-700 dark:text-slate-300 truncate', (t.describe ? t.describe + ' › ' : '') + t.title));
        text.lastChild.title = t.title;
        text.appendChild(el('div', 'text-xs text-slate-400 truncate', t.tags.filter(function (g) { return !SITE_TAGS[g]; }).join(' ') + '  ·  ' + t.location));
        var btn = runButton('▶ Run');
        btn.addEventListener('click', function () {
          var params = { project: t.plan, location: t.location };
          if (sharedLocation[t.plan + '|' + t.location] > 1) params.title = t.title;
          triggerRun(params, btn, '"' + t.title + '" on ' + siteName(t.plan));
        });
        var actions = el('div', 'shrink-0 flex items-center gap-2');
        actions.appendChild(el('span', 'run-icon inline-flex items-center text-sm'));
        actions.appendChild(btn);
        row.appendChild(text);
        row.appendChild(actions);
        group.appendChild(row);
      });
      menu.appendChild(group);
    });
    if (!shown.length) menu.appendChild(el('p', 'text-sm text-slate-400', 'No tests match.'));
    updateRunIcons();
  }

  // Is catalog test t part of the run started with these params? (Mirrors the Playwright filters.)
  function inRun(t, p) {
    if (p.project && t.plan !== p.project) return false;
    if (p.location && (p.location.indexOf(':') >= 0 ? t.location !== p.location : t.file !== p.location)) return false;
    if (p.testFilter && t.tags.indexOf(p.testFilter) < 0) return false;
    if (p.title && t.title !== p.title) return false;
    return true;
  }
  function testKey(t) { return t.plan + '|' + t.location + '|' + t.title; }

  var RUN_ICONS = {
    passed: '<span class="text-emerald-600 dark:text-emerald-400" title="Passed">✓</span>',
    failed: '<span class="text-rose-600 dark:text-rose-400" title="Failed">✗</span>',
    flaky: '<span class="text-amber-600 dark:text-amber-400" title="Flaky">⚠</span>',
    skipped: '<span class="text-slate-400" title="Skipped">–</span>',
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
    // Only one local run at a time: every other Run button waits until it finishes.
    Array.prototype.forEach.call(document.querySelectorAll('#runAllBtn, #groupChips button, #testMenu h3 + button'), function (b) {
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
  }

  function render() { renderTabs(); renderGroups(); renderList(); }

  document.getElementById('runAllBtn').addEventListener('click', function () {
    triggerRun({ project: site }, this, site ? 'all ' + siteName(site) + ' tests' : 'full regression suite');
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
            plan: t.plan, file: t.file, location: t.location || t.file,
          };
        });
        render();
      })
      .catch(function () {
        document.getElementById('testMenu').innerHTML = '<p class="text-sm text-slate-400">Test catalog unavailable.</p>';
      });
  }
})();
</script>

</body>
</html>
`;

fs.writeFileSync(path.join(pagesDir, 'index.html'), html);
console.log(`Dashboard rebuilt with ${runDirs.length} run(s).`);
