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
            <a href="runs/${encodeURIComponent(r.dir)}/index.html" class="inline-flex items-center gap-1 rounded-md bg-slate-900 dark:bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-white dark:text-slate-900 hover:bg-slate-700 dark:hover:bg-white">View report</a>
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
        ${latest ? `<a href="runs/${encodeURIComponent(latest.dir)}/index.html" class="mt-4 inline-flex items-center gap-1 rounded-md bg-slate-900 dark:bg-slate-100 px-3 py-1.5 text-sm font-medium text-white dark:text-slate-900 hover:bg-slate-700 dark:hover:bg-white">View latest report</a>` : ''}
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
      <div class="p-5 space-y-3">
        <button id="runAllBtn" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed">
          ▶ Run full regression suite
        </button>
        <div id="testMenu" class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2"></div>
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

  var SPINNER_SVG = '<svg class="animate-spin h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">'
    + '<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>'
    + '<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>'
    + '</svg>';

  function triggerRun(testFilter, btn) {
    var creds = getCreds();
    if (!creds) {
      showLogin('Please sign in again.');
      return;
    }
    var original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = SPINNER_SVG + '<span>Running…</span>';
    fetch('/api/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: creds.username, password: creds.password, testFilter: testFilter || undefined }),
    })
      .then(function (r) { return r.json().then(function (body) { return { ok: r.ok, body: body }; }); })
      .then(function (res) {
        if (res.ok) {
          toast('Run triggered' + (testFilter ? ' for ' + testFilter : ' (full suite)') + '. Check GitHub Actions in a minute.', true);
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

  document.getElementById('runAllBtn').addEventListener('click', function () {
    triggerRun(null, this);
  });

  function loadTestMenu() {
    fetch('test-catalog.json')
      .then(function (r) { return r.json(); })
      .then(function (catalog) {
        var menu = document.getElementById('testMenu');
        catalog.forEach(function (t) {
          var row = document.createElement('div');
          row.className = 'flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2';
          var label = document.createElement('span');
          label.className = 'text-sm text-slate-700 dark:text-slate-300 truncate';
          label.textContent = t.title;
          label.title = t.title + ' (' + t.tag + ')';
          var btn = document.createElement('button');
          btn.className = 'shrink-0 inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700';
          btn.textContent = '▶ Run';
          btn.addEventListener('click', function () { triggerRun(t.tag, btn); });
          row.appendChild(label);
          row.appendChild(btn);
          menu.appendChild(row);
        });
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
