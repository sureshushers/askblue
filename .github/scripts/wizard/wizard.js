(function () {
  var SITES = ['medical', 'dental', 'vision'];
  var NAMES = { medical: 'Medical', dental: 'Dental', vision: 'Vision' };
  var STEPS = [
    ['Capture baseline', 'On-Prem, before migration'],
    ['Migrate to AWS', 'Infra team, outside this tool'],
    ['Validate on AWS', 'Post migration'],
    ['Compare and sign off', 'On-Prem vs AWS']];
  var NEXT = { 1: 'Continue to migration', 2: 'Continue to validation', 3: 'Continue to comparison' };
  var GROUP_ORDER = ['@Baseline', '@HeaderFooter', '@Images', '@Summary', '@Links', '@Eligibility', '@RetiredMedicare', '@RecommendationFlow'];
  var GROUP_LABEL = { '@RecommendationFlow': 'Recommendation logic' };
  var STEP_KEY = 'askblue-wizard-step';
  var NAME_KEY = 'askblue-wizard-name';
  var PENDING_KEY = 'askblue-wizard-after-run';
  var PLAN_KEY = 'askblue-wizard-plan';
  var STAGE_KEY = 'askblue-wizard-stage';
  var STAGES = [['staging', 'Staging'], ['prod', 'Production']];

  var root = null, onRunStarted = null, onPlanShown = null;
  var S = { device: 'desktop', stage: 'staging', overrideOpen: false, plan: 'medical', step: {}, signOpen: false, ignoreOpen: 0, W: null, caps: {}, results: {}, catalog: [], running: false, check: {}, screen: {}, diff: false, error: '', busy: false };

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function host(u) { return String(u || '').replace(/^https?:\/\//, '').replace(/\/$/, ''); }
  function when(iso) { return iso ? iso.slice(0, 10) + ' ' + iso.slice(11, 16) + ' UTC' : ''; }
  function getJson(url) { return fetch(url).then(function (r) { return r.json().then(function (b) { if (!r.ok) throw new Error(b.error || 'Request failed.'); return b; }); }); }
  function postJson(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (b) { if (!r.ok) throw new Error(b.error || 'Request failed.'); return b; }); });
  }
  function stepKey() { return (S.stage === 'prod' ? STEP_KEY : STEP_KEY + '-' + S.stage) + (S.device === 'phone' ? '-phone' : ''); }
  function readSteps() { try { return JSON.parse(localStorage.getItem(stepKey()) || '{}') || {}; } catch (e) { return {}; } }
  function saveSteps() { try { localStorage.setItem(stepKey(), JSON.stringify(S.step)); } catch (e) { } }
  function userName() { try { return localStorage.getItem(NAME_KEY) || ''; } catch (e) { return ''; } }
  function setUserName(v) { try { localStorage.setItem(NAME_KEY, v); } catch (e) { } }

  function planCatalog(site) { return S.catalog.filter(function (t) { return t.plan === 'baseline-' + site && t.device === S.device; }); }
  function screenText(v) { return (v || '390x844').replace('x', ' × '); }
  function sizeName() { return S.device === 'phone' ? 'Mobile' : 'Desktop'; }
  function captures(site) { return S.caps[site] || []; }
  function capName(c, site) { return c.label || (NAMES[site] + (S.device === 'phone' ? ' mobile' : '') + ' baseline ' + c.captured_at.slice(0, 10)); }
  function capLine(c, site) { return when(c.captured_at) + ' · On-Prem · ' + capName(c, site) + ' (' + c.shot_count + ' pages' + (S.device === 'phone' ? ', ' + screenText(c.screen) : '') + ')'; }

  function defaultStep(site) {
    var w = S.W[site];
    if (w.signOff) return 4;
    if (w.migrationConfirmed) return 3;
    if (captures(site).length) return 2;
    return 1;
  }
  function stepOf(site) { return S.step[site] || defaultStep(site); }
  function setStep(site, n) { S.step[site] = n; saveSteps(); }

  function validation(site) {
    var w = S.W[site], r = S.results[site];
    if (!r || !r.comparison || !w.migrationConfirmed) return null;
    if (r.comparison.comparedAt < w.migrationConfirmed.at) return null;
    return r;
  }

  function groups(site) {
    var tests = planCatalog(site), r = validation(site);
    var byTitle = {};
    var id = function (x) { return (x.device || 'desktop') + '|' + x.title; }; // the same test runs on desktop and phone
    if (r) r.comparison.results.forEach(function (x) { byTitle[id(x)] = x; });
    var tags = {};
    tests.forEach(function (t) { t.tags.forEach(function (g) { if (GROUP_ORDER.indexOf(g) >= 0) tags[g] = 1; }); });
    return GROUP_ORDER.filter(function (g) { return tags[g]; }).map(function (g) {
      var members = tests.filter(function (t) { return t.tags.indexOf(g) >= 0; });
      var seen = 0, failed = 0, ignored = 0;
      members.forEach(function (t) { var x = byTitle[id(t)]; if (x) { seen++; if (x.failed) { if (x.ignored) ignored++; else failed++; } } });
      return { name: GROUP_LABEL[g] || g, count: members.length, state: !seen ? 'wait' : failed ? 'bad' : 'ok', failed: failed, ignored: ignored };
    });
  }

  function prettyScreen(n) { var t = n.replace(/^phone-/, '').replace(/-/g, ' '); return t.charAt(0).toUpperCase() + t.slice(1); }
  function shotsHtml(plan, cmp) {
    var list = cmp && cmp.screens || [];
    if (!list.length) return '<div class="row"><div class="shot">On-Prem · summary screen for a chosen set of answers</div><div class="shot">AWS · same answers, same screen</div></div>';
    var cur = list.filter(function (x) { return x.name === S.screen[plan]; })[0] || list[0];
    var opts = list.map(function (x) { return '<option value="' + esc(x.name) + '"' + (x === cur ? ' selected' : '') + '>' + esc(prettyScreen(x.name)) + '</option>'; }).join('');
    var phone = S.device === 'phone';
    var img = function (label, src) {
      var frame = phone ? 'max-width:392px;max-height:640px;overflow-y:auto;border:1px solid var(--line);border-radius:10px' : '';
      var fit = phone ? 'display:block;width:100%;height:auto;background:#fff' : 'width:100%;height:auto;max-height:640px;object-fit:contain;object-position:top;border:1px solid var(--line);border-radius:10px;background:#fff';
      return '<figure style="flex:1 1 ' + (phone ? '240px' : '320px') + ';margin:0;display:flex;flex-direction:column;gap:8px;min-width:0"><figcaption style="font-size:14px;font-weight:600">' + label + '</figcaption><div style="' + frame + '"' + (phone ? ' tabindex="0"' : '') + '><a href="' + esc(src) + '" target="_blank" rel="noopener"><img src="' + esc(src) + '" alt="' + esc(label + ' · ' + prettyScreen(cur.name)) + '" style="' + fit + '"></a></div></figure>';
    };
    return '<div style="display:flex;flex-direction:column;gap:12px"><div class="row" style="align-items:flex-end"><div class="field" style="flex:2 1 300px"><label class="l" for="wzScreen">Summary screen (same answers on both sites)</label><select id="wzScreen">' + opts + '</select></div>' +
      (cur.diff ? '<button type="button" class="btn sm" data-act="diff" aria-pressed="' + !!S.diff + '">' + (S.diff ? 'Hide differences' : 'Show differences') + '</button>' : '') + '</div>' +
      '<div class="row">' + img('On-Prem capture', cur.expected) + img('AWS', cur.actual) + (S.diff && cur.diff ? img('Differences', cur.diff) : '') + '</div>' +
      '<p class="muted" style="font-size:13px">Click an image to open it full size.</p></div>';
  }

  function openFailures(cmp) { return cmp.results.filter(function (x) { return x.failed && !x.ignored; }).length; }

  function failuresHtml(plan, cmp, signed) {
    var list = cmp ? cmp.results.filter(function (x) { return x.failed; }) : [];
    if (!list.length) return '';
    var ignored = list.length - openFailures(cmp);
    var link = function (label, src) { return src ? '<a class="lnk" href="' + esc(src) + '" target="_blank" rel="noopener">' + label + '</a>' : ''; };
    var rows = list.map(function (x) {
      var title = x.title;
      var why = String(x.error || 'No error text was recorded.').replace(/\u001b\[[0-9;]*m/g, '').split('\n').filter(function (l) { return l.trim(); }).slice(0, 10).join('\n');
      var shots = x.screens.map(function (sc) { return '<div style="display:flex;gap:10px;flex-wrap:wrap;font-size:13px"><span>' + esc(prettyScreen(sc.name)) + ':</span>' + link('On-Prem', sc.expected) + link('AWS', sc.actual) + link('Differences', sc.diff) + '</div>'; }).join('');
      var action = x.ignored
        ? '<div style="font-size:13px"><span class="status ok">Ignored</span> by ' + esc(x.ignored.by) + ', ' + esc(when(x.ignored.at)) + ': ' + esc(x.ignored.reason) + (signed ? '' : ' <button type="button" class="btn sm" data-ignore-undo="' + x.id + '">Undo</button>') + '</div>'
        : signed ? ''
        : S.ignoreOpen === x.id
          ? '<div class="field" style="max-width:320px"><label class="l" for="wzIgBy">Your name</label><input type="text" id="wzIgBy" maxlength="80" value="' + esc(userName()) + '"></div><div class="field"><label class="l" for="wzIgWhy">What you checked, and why it is not a problem</label><textarea id="wzIgWhy" rows="2" maxlength="500"></textarea></div><div class="row" style="gap:12px"><button type="button" class="btn primary" data-ignore-confirm="' + x.id + '">Ignore this failure</button><button type="button" class="btn" data-ignore-cancel>Cancel</button></div>'
          : '<div><button type="button" class="btn sm" data-ignore-open="' + x.id + '">Ignore it…</button></div>';
      return '<div style="display:flex;flex-direction:column;gap:8px;border:1px solid var(--line);border-radius:10px;padding:12px"><div style="font-weight:600">' + esc(title) + '</div><pre style="margin:0;white-space:pre-wrap;word-break:break-word;font-size:12px;max-height:120px;overflow:auto" tabindex="0">' + esc(why) + '</pre>' + shots + action + '</div>';
    }).join('');
    return '<div style="display:flex;flex-direction:column;gap:10px"><h3>Failed tests · ' + (list.length - ignored) + ' to review' + (ignored ? ' · ' + ignored + ' ignored' : '') + '</h3><p class="muted" style="font-size:13px">Look at the screens first. Ignoring applies to this run only, and is listed in the PDF.</p>' + rows + '</div>';
  }

  function html() {
    var plan = S.plan, name = NAMES[plan], w = S.W[plan], caps = captures(plan), has = caps.length > 0;
    var cur = stepOf(plan), signed = !!w.signOff, tests = planCatalog(plan).length;
    var pages = has ? caps[0].shot_count : null;
    var onprem = host(w.onprem), aws = host(w.aws);
    var stageName = S.stage === 'prod' ? 'Production' : 'Staging';
    var locked = !!w.locked;
    var val = validation(plan);
    var tabs = SITES.map(function (k) {
      var kw = S.W[k], so = !!kw.signOff;
      return '<button type="button" class="tab" aria-pressed="' + (k === plan) + '" data-plan="' + k + '"><span class="n">' + NAMES[k] + ' plan finder</span>' +
        '<span class="s ' + (so ? 'ok' : '') + '">' + (so ? 'Signed off' : 'Step ' + stepOf(k) + ' of 4') + '</span><span class="u">' + esc(host(kw.onprem)) + '</span></button>';
    }).join('');
    var steps = STEPS.map(function (s, i) {
      var n = i + 1, done = n < cur || (n === 4 && signed), on = n === cur && !done;
      return '<button type="button" class="step ' + (done ? 'done' : on ? 'on' : '') + '" data-go="' + n + '"' + (on ? ' aria-current="step"' : '') + '><div class="bar"></div><div class="body"><div class="dot">' + (done ? '✓' : n) + '</div><div>' +
        '<div class="t">' + s[0] + '</div><div class="w">' + s[1] + '</div><div class="st">' + (done ? 'Done' : on ? 'Current step' : 'Not started') + '</div></div></div></button>';
    }).join('');
    var body = '';
    var err = S.error ? '<div class="err" role="alert">' + esc(S.error) + '</div>' : '';
    var busy = S.busy ? ' disabled' : '';
    var runDis = (S.busy || S.running) ? ' disabled' : '';
    var notes = '';
    if (w.sameUrl) notes += '<div class="err" role="alert">The On-Prem and AWS URLs for ' + stageName + ' ' + name + ' are identical, so an AWS run compares the site with itself. Set the AWS URL under Admin.</div>';
    if (locked) notes += '<section class="card" style="gap:12px"><div><h3>Production is locked until ' + name + ' is signed off in staging</h3><p class="muted" style="margin-top:6px">You can capture the Production baseline now. Validation and sign-off wait for staging.</p></div>' +
      (S.overrideOpen
        ? '<div class="field" style="max-width:320px"><label class="l" for="wzOvBy">Your name</label><input type="text" id="wzOvBy" maxlength="80" value="' + esc(userName()) + '"></div><div class="field"><label class="l" for="wzOvWhy">Reason for going ahead without the staging sign-off</label><textarea id="wzOvWhy" rows="2" maxlength="500"></textarea></div><div class="row" style="gap:12px"><button type="button" class="btn primary" data-act="override">Record override and unlock</button><button type="button" class="btn" data-override="cancel">Cancel</button></div>'
        : '<div><button type="button" class="btn" data-override="open">Override…</button></div>') + '</section>';
    else if (w.override) notes += '<p class="muted" style="font-size:13px">Production was unlocked without a staging sign-off by ' + esc(w.override.by) + ', ' + esc(when(w.override.at)) + ': ' + esc(w.override.reason) + '</p>';
    var runNote = S.running ? '<span class="muted" style="font-size:13px">A run is already in progress.</span>' : '';

    if (cur === 1) {
      body = '<div class="row" style="align-items:flex-start"><section class="card main"><div><h2>Step 1 · Capture the On-Prem baseline</h2>' +
        '<p class="muted" style="margin-top:8px;line-height:1.55">Run this on the current On-Prem site, before migration. Playwright answers the plan finder\'s questions and saves what it sees: pages, headers and footers, images, links and the plan recommended for each set of answers. Earlier captures are kept, never overwritten.</p></div>' +
        '<div class="row"><div class="field"><div class="l">Environment</div><div class="ro">On-Prem · capture is On-Prem only</div></div>' +
        '<div class="field"><div class="l">Scope</div><div class="ro">' + name + ' plan finder · ' + (pages ? pages + ' pages' : 'pages counted on first capture') + (S.device === 'phone' ? ' at ' + screenText(S.mobileScreen) + ', chosen under Admin' : ' at desktop size') + '</div></div>' +
        '<div class="field full"><div class="l">Site</div><div class="ro">' + esc(onprem) + ' · URL for each environment is set under Admin</div></div></div>' +
        (onprem ? '' : '<div class="err">No ' + stageName + ' On-Prem URL is set. Add it under Admin first.</div>') +
        '<div class="row" style="align-items:center;gap:12px"><button type="button" class="btn primary" data-act="capture"' + (onprem ? runDis : ' disabled') + '>Capture new ' + name + ' baseline</button>' +
        '<a class="lnk" href="/baselines?device=' + S.device + '#' + plan + '" target="_blank" rel="noopener">View baseline screenshots</a>' + runNote + '</div>' +
        '<p class="muted" style="font-size:13px">The capture is named and dated automatically. You can rename it later from the run history.</p></section>' +
        '<aside class="card aside side" style="gap:16px"><h3>Saved ' + name + ' captures</h3>' +
        (has ? '' : '<div class="empty">No capture yet. Capture the ' + name + ' baseline while the site is still On-Prem.</div>') +
        (has ? '<div class="cap-list" tabindex="0" role="region" aria-label="Saved ' + name + ' captures">' : '') +
        caps.map(function (c, i) {
          return '<div class="cap ' + (i === 0 ? 'latest' : '') + '"><div class="top"><span style="font-size:14px;font-weight:600">' + esc(capName(c, plan)) + '</span>' + (i === 0 ? '<span class="badge">Latest</span>' : '') + '</div>' +
            '<div class="muted" style="font-size:13px">' + esc(when(c.captured_at)) + ' · On-Prem · ' + c.shot_count + ' pages' + (S.device === 'phone' ? ' · ' + esc(screenText(c.screen)) : '') + '</div></div>';
        }).join('') + (has ? '</div>' : '') +
        '<p class="muted" style="font-size:13px;line-height:1.5">Capture as often as you like. You choose which one to compare against in step 3. <a href="/baselines/history" target="_blank" rel="noopener">Captures &amp; comparisons</a></p></aside></div>';
    } else if (cur === 2) {
      var mc = w.migrationConfirmed, chk = S.check[plan];
      var connRow = '<div class="check ' + (chk ? (chk.ok ? 'done' : 'bad') : '') + '"><div class="l"><div class="ring">' + (chk && chk.ok ? '✓' : '') + '</div><div><div style="font-size:15px;font-weight:600">AWS site responds at the Environment URL</div><div class="muted" style="font-size:13px">' +
        (chk ? (chk.ok ? 'Reachable · ' + esc(chk.host) + ' · HTTP ' + chk.httpStatus + (chk.certWarning ? '. Certificate not verified on this computer (' + esc(chk.certWarning) + '): usual behind a company proxy, otherwise ask infra to check the certificate chain.' : '') : 'Not reachable · ' + esc(chk.error || ('HTTP ' + chk.httpStatus))) : (aws ? 'Not checked · ' + esc(aws) + ' · URL is set under Admin' : 'Not checked · no AWS URL set under Admin')) +
        '</div></div></div><button type="button" class="btn sm" data-act="check"' + (aws && !S.busy ? '' : ' disabled') + '>Check connection</button></div>';
      body = '<div class="row" style="align-items:flex-start"><section class="card main"><div><h2>Step 2 · Migrate to AWS</h2>' +
        '<p class="muted" style="margin-top:8px;line-height:1.55">The migration happens outside this tool. Close this page and come back after cutover. The baseline stays saved.</p></div>' +
        '<div style="display:flex;flex-direction:column;gap:10px">' +
        '<div class="check ' + (has ? 'done' : '') + '"><div class="l"><div class="ring">' + (has ? '✓' : '') + '</div><div><div style="font-size:15px;font-weight:600">' + name + ' baseline captured on On-Prem</div><div class="muted" style="font-size:13px">' + (has ? caps.length + ' capture' + (caps.length === 1 ? '' : 's') + ' saved · latest ' + esc(when(caps[0].captured_at)) : 'No capture saved yet') + '</div></div></div></div>' +
        '<div class="check ' + (mc ? 'done' : 'wait') + '"><div class="l"><div class="ring">' + (mc ? '✓' : '') + '</div><div><div style="font-size:15px;font-weight:600">Infrastructure team completes the move to AWS</div>' +
        (mc ? '<div class="muted" style="font-size:13px">Marked complete ' + esc(when(mc.at)) + ' by ' + esc(mc.by) + '</div>' : '<div style="font-size:13px;color:var(--amber-ink)">Waiting · you confirm below</div>') + '</div></div></div>' +
        connRow + '</div>' +
        (mc || signed ? '' : '<div class="field" style="max-width:320px"><label class="l" for="wzName">Your name</label><input type="text" id="wzName" maxlength="80" value="' + esc(userName()) + '"></div>') +
        '<div class="row" style="align-items:center;gap:12px">' + (mc ? '<button type="button" class="btn primary" data-set="3">Continue to validation</button>' : '<button type="button" class="btn primary" data-act="migrated"' + (has && !S.busy ? '' : ' disabled') + '>Mark migration complete</button>' + (has ? '' : '<span class="muted" style="font-size:13px">Needs a baseline capture first.</span>')) + '</div></section>' +
        '<aside class="card aside side"><h3>Nothing to run here</h3><p class="muted" style="font-size:14px;line-height:1.55">This step is a handoff. Validation stays behind it, so it can never run against the old site by mistake.</p>' +
        '<div style="height:1px;background:var(--line)"></div><div class="muted" style="font-size:13px">Will compare against</div><div style="font-size:14px;font-weight:600">' + (has ? 'Latest On-Prem ' + name + ' capture' : 'No capture yet') + '</div></aside></div>';
    } else if (cur === 3) {
      var waiting = !w.migrationConfirmed;
      var canRun = has && !waiting && !locked && !!aws && !S.busy && !S.running;
      body = '<div class="row" style="align-items:flex-start"><section class="card main"><div><h2>Step 3 · Run post-migration validation</h2>' +
        '<p class="muted" style="margin-top:8px;line-height:1.55">Playwright answers the same questions on AWS and checks pages and recommended plans against the capture you choose. The capture is never changed.</p></div>' +
        '<div class="row"><div class="field"><div class="l">Environment</div><div class="ro aws">AWS' + (aws ? ' · ' + esc(aws) : '') + '</div></div>' +
        '<div class="field" style="flex:2 1 300px"><label class="l" for="wzCmp">Compare against</label><select id="wzCmp"><option value="">' + (has ? 'Latest On-Prem capture' : 'No capture yet') + '</option>' +
        caps.map(function (c) { return '<option value="' + esc(c.folder) + '"' + (S.pick === c.folder ? ' selected' : '') + '>' + esc(capLine(c, plan)) + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="prog"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;font-size:14px"><span style="font-weight:600">' + (tests ? tests + ' tests ready' : 'Tests ready after first capture') + '</span><span class="muted">Pages and recommendation logic, ' + sizeName().toLowerCase() + ' only</span></div>' +
        '<div class="track"><i style="width:' + (S.running ? '8' : '0') + '%"></i></div><div class="muted" style="font-size:13px">' + (S.running ? 'A run is in progress. Counts show in the progress window.' : 'Not started') + ' · workers and Show browser are set under Admin</div></div>' +
        '<div class="row" style="align-items:center;gap:12px"><button type="button" class="btn primary" data-act="validate"' + (canRun ? '' : ' disabled') + '>Run post validation</button>' +
        (!has ? '<span class="muted" style="font-size:13px">Needs a baseline capture first.</span>' : waiting ? '<span class="muted" style="font-size:13px">Mark the migration complete in step 2 first.</span>' : locked ? '<span class="muted" style="font-size:13px">Locked until staging is signed off.</span>' : (!aws ? '<span class="muted" style="font-size:13px">Set the AWS URL under Admin first.</span>' : runNote)) + '</div></section>' +
        '<aside class="card aside side"><h3>What gets compared</h3><ul style="margin:0;padding-left:20px;font-size:14px;line-height:1.8"><li>Page summary and content</li><li>Header and footer</li><li>Images and links</li><li>Recommended plan for each set of answers</li></ul></aside></div>';
    } else {
      var cmp = val && val.comparison;
      var gs = groups(plan);
      var reportHref = val && val.run ? '/runs/' + encodeURIComponent(val.run.dir) + '/index.html' : '';
      var canSign = !!cmp && !!w.migrationConfirmed && !locked && cmp.status !== 'running';
      var by = userName();
      body = '<section class="card"><div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;align-items:flex-start"><div><h2>Step 4 · Compare and sign off ' + name + '</h2>' +
        '<p class="muted" style="margin-top:8px;line-height:1.55">' + (cmp ? 'Results of the latest AWS run, ' + esc(when(cmp.comparedAt)) + '.' : 'Results appear here after step 3 runs all the tests. Single-test and tag runs do not count.') + '</p></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">' + (reportHref ? '<a class="btn" style="display:flex;align-items:center;text-decoration:none;color:var(--ink)" href="' + reportHref + '" target="_blank" rel="noopener">Open full report</a>' : '<button type="button" class="btn" disabled>Open full report</button>') +
        (cmp ? '<a class="btn" style="display:flex;align-items:center;text-decoration:none;color:var(--ink)" href="/api/wizard/report.pdf?site=' + plan + '&stage=' + S.stage + '&device=' + S.device + '" download>Export PDF</a>' : '<button type="button" class="btn" disabled>Export PDF</button>') + (signed ? '<span class="badge-ok">✓ Signed off</span>' : '<button type="button" class="btn primary" data-sign="open"' + (canSign ? '' : ' disabled') + '>Sign off migration</button>') + '</div></div>' +
        '<div class="tiles"><div class="tile"><div class="k">Pages compared</div><div class="v">' + (cmp && cmp.capture ? cmp.capture.shot_count : '—') + '</div></div><div class="tile"><div class="k">Tests run</div><div class="v">' + (cmp ? cmp.total : '—') + '</div></div>' +
        '<div class="tile"><div class="k">Differences found</div><div class="v ' + (cmp ? '' : 'muted') + '"' + (cmp && openFailures(cmp) ? ' style="color:var(--red)"' : '') + '>' + (cmp ? openFailures(cmp) : 'Pending') + '</div>' + (cmp && cmp.failed > openFailures(cmp) ? '<div class="muted" style="font-size:13px">plus ' + (cmp.failed - openFailures(cmp)) + ' ignored</div>' : '') + '</div>' +
        '<div class="tile"><div class="k">Compared against</div><div style="font-size:15px;font-weight:600;padding-top:8px">' + (cmp && cmp.capture ? esc(when(cmp.capture.captured_at)) + ' · ' + esc(cmp.capture.label || (name + ' baseline')) + (S.device === 'phone' ? ' · ' + esc(screenText(cmp.capture.screen)) : '') : (has ? 'Latest On-Prem capture' : 'No capture yet')) + '</div></div></div>' +
        '<div style="overflow-x:auto"><table><thead><tr><th>Check group</th><th>Tests</th><th>Result</th></tr></thead><tbody>' +
        (gs.length ? gs.map(function (g) {
          return '<tr><td style="font-weight:600">' + esc(g.name) + '</td><td>' + (g.count || '—') + '</td><td><span class="status ' + g.state + '">' + (g.state === 'ok' ? 'Passed' : g.state === 'bad' ? 'Differences (' + g.failed + ')' : 'Awaiting run') + '</span>' + (g.ignored ? ' <span class="muted" style="font-size:13px">' + g.ignored + ' ignored</span>' : '') + '</td></tr>';
        }).join('') : '<tr><td colspan="3" class="muted">Check groups appear after the first capture.</td></tr>') + '</tbody></table></div>' +
        shotsHtml(plan, cmp) +
        failuresHtml(plan, cmp, signed) +
        (S.signOpen && !signed ? '<div class="signbox"><h3 style="font-size:18px">Sign off the ' + name + ' plan finder on AWS</h3>' +
          '<label class="c"><input type="checkbox" id="wzC1"> I reviewed every difference in the report.</label>' +
          '<label class="c"><input type="checkbox" id="wzC2"> Recommended plans match the On-Prem baseline, or any difference is accepted.</label>' +
          '<div class="field"><label class="l" for="wzBy">Your name</label><input type="text" id="wzBy" maxlength="80" value="' + esc(by) + '"></div>' +
          '<div class="field"><label class="l" for="wzNotes">Notes (optional)</label><textarea id="wzNotes" rows="3" maxlength="2000"></textarea></div>' +
          '<div class="row" style="gap:12px"><button type="button" class="btn go" id="wzConfirm" data-sign="confirm" disabled>Confirm sign-off</button><button type="button" class="btn" data-sign="cancel">Cancel</button></div></div>' : '') +
        (signed ? '<div class="signed">' + name + ' plan finder signed off on AWS by ' + esc(w.signOff.by) + ', ' + esc(when(w.signOff.at)) + '. The sign-off is saved and can\'t be edited.' + (w.signOff.notes ? '<div style="font-weight:400;margin-top:6px;white-space:pre-wrap">' + esc(w.signOff.notes) + '</div>' : '') + '</div>' : '') + '</section>';
    }
    return '<div class="wz"><div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between"><div style="display:flex;flex-direction:column;gap:6px"><div class="eyebrow">AskBlue plan finders · Medical, Dental, Vision</div><h1>Migration validation · ' + sizeName() + '</h1>' +
      '<p class="muted" style="font-size:16px">Prove each plan finder asks the same questions and recommends the same plans on AWS as it did On-Prem.</p></div>' +
      '<div style="display:flex;align-items:center;gap:10px"><span class="pill">On-Prem (rack and stack)</span><span aria-hidden="true" class="muted">→</span><span class="pill aws">AWS</span></div></div>' +
      '<div class="row" role="group" aria-label="Stage" style="gap:10px">' + STAGES.map(function (s, i) {
        return '<button type="button" class="btn' + (S.stage === s[0] ? ' primary' : '') + '" aria-pressed="' + (S.stage === s[0]) + '" data-stage="' + s[0] + '">' + (i + 1) + ' · ' + s[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="tabs" role="group" aria-label="Plan finder">' + tabs + '</div><nav class="steps" aria-label="Migration steps">' + steps + '</nav>' + err + notes + body +
      '<div class="nav"><button type="button" class="btn" data-back' + (cur === 1 ? ' disabled' : '') + '>Back</button>' + (cur < 4 ? '<button type="button" class="btn ghost" data-next>' + NEXT[cur] + '</button>' : '') + '</div></div>';
  }

  function draw() {
    var keep = { name: (root.querySelector('#wzName') || {}).value };
    root.innerHTML = html();
    var n = root.querySelector('#wzName');
    if (n && keep.name != null) n.value = keep.name;
    try { sessionStorage.setItem(PLAN_KEY, S.plan); } catch (e) { }
    if (onPlanShown) onPlanShown(S.plan, S.stage);
  }

  function load() {
    S.error = '';
    var stage = S.stage, device = S.device, size = '&device=' + S.device;
    return Promise.all([
      getJson('/api/wizard?stage=' + S.stage + size),
      getJson('/test-catalog.json').catch(function () { return []; }),
      getJson('/api/status').catch(function () { return { running: false }; }),
      Promise.all(SITES.map(function (s) { return getJson('/api/baseline/captures?site=' + s).then(function (l) { return l.filter(function (c) { return c.environment === 'onprem' && (c.stage || 'prod') === stage && c.device === device; }); }); })),
      getJson('/api/settings').catch(function () { return {}; }),
      Promise.all(SITES.map(function (s) { return getJson('/api/wizard/results?site=' + s + '&stage=' + stage + size).catch(function () { return null; }); })),
    ]).then(function (r) {
      if (stage !== S.stage || device !== S.device) return; // another stage or size was picked while this one loaded
      S.W = r[0]; S.catalog = r[1]; S.running = !!r[2].running;
      SITES.forEach(function (s, i) { S.caps[s] = r[3][i]; S.results[s] = r[5][i]; });
      S.mobileScreen = r[4].mobileScreen;
      S.step = readSteps();
      try {
        var pend = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null');
        if (pend && !S.running && (pend.stage || 'prod') === S.stage && (pend.device || 'desktop') === S.device) { sessionStorage.removeItem(PENDING_KEY); S.step[pend.site] = pend.step; saveSteps(); S.plan = pend.site; }
      } catch (e) { }
      draw();
    }).catch(function (e) {
      root.innerHTML = '<div class="wz"><div class="err" role="alert">AWS Migration Tests needs the local dashboard server (npm run dashboard). ' + esc(e.message) + '</div></div>';
    });
  }

  function act(kind) {
    var plan = S.plan, name = NAMES[plan];
    S.error = '';
    if (kind === 'capture') {
      var label = name + (S.device === 'phone' ? ' mobile' : '') + ' baseline ' + new Date().toISOString().slice(0, 10);
      S.busy = true; draw();
      postJson('/api/trigger', { project: 'baseline-' + plan, device: S.device, stage: S.stage, env: 'onprem', updateSnapshots: true, label: label })
        .then(function () { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ site: plan, stage: S.stage, device: S.device, step: 1 })); if (onRunStarted) onRunStarted(); })
        .catch(function (e) { S.error = e.message; })
        .then(function () { S.busy = false; draw(); });
    } else if (kind === 'validate') {
      var sel = root.querySelector('#wzCmp'), body = { project: 'baseline-' + plan, device: S.device, stage: S.stage, env: 'aws', wizard: true };
      if (sel && sel.value) body.capture = sel.value;
      S.busy = true; draw();
      postJson('/api/trigger', body)
        .then(function () { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ site: plan, stage: S.stage, device: S.device, step: 4 })); if (onRunStarted) onRunStarted(); })
        .catch(function (e) { S.error = e.message; })
        .then(function () { S.busy = false; draw(); });
    } else if (kind === 'check') {
      S.busy = true; draw();
      postJson('/api/environments/check', { url: S.W[plan].aws })
        .then(function (r) { S.check[plan] = r; })
        .catch(function (e) { S.check[plan] = { ok: false, error: e.message }; })
        .then(function () { S.busy = false; draw(); });
    } else if (kind === 'override') {
      var who = root.querySelector('#wzOvBy').value.trim(), why = root.querySelector('#wzOvWhy').value.trim();
      if (!who || !why) { S.error = 'Enter your name and a reason to override the lock.'; draw(); return; }
      setUserName(who); S.busy = true;
      postJson('/api/wizard/override', { site: plan, device: S.device, stage: S.stage, by: who, reason: why })
        .then(function (w) { S.W[plan] = w; S.overrideOpen = false; })
        .catch(function (e) { S.error = e.message; })
        .then(function () { S.busy = false; draw(); });
    } else if (kind === 'migrated') {
      var inp = root.querySelector('#wzName'), by = inp ? inp.value.trim() : userName();
      if (!by) { S.error = 'Enter your name to mark the migration complete.'; draw(); return; }
      setUserName(by); S.busy = true; draw();
      postJson('/api/wizard/migration', { site: plan, device: S.device, stage: S.stage, by: by })
        .then(function (w) { S.W[plan] = w; setStep(plan, 3); })
        .catch(function (e) { S.error = e.message; })
        .then(function () { S.busy = false; draw(); });
    }
  }

  function ignore(resultId, undo) {
    var plan = S.plan, body = { site: plan, device: S.device, stage: S.stage, resultId: resultId, undo: undo };
    if (!undo) {
      body.by = root.querySelector('#wzIgBy').value.trim(); body.reason = root.querySelector('#wzIgWhy').value.trim();
      // Say so next to the form, keeping what was typed.
      if (!body.by || !body.reason) { root.querySelector(body.by ? '#wzIgWhy' : '#wzIgBy').focus(); return; }
      setUserName(body.by);
    }
    S.error = '';
    postJson('/api/wizard/ignore', body)
      .then(function () { S.ignoreOpen = 0; return load(); })
      .catch(function (e) { S.error = e.message; draw(); });
  }

  function confirmSignOff() {
    var plan = S.plan, by = root.querySelector('#wzBy').value.trim();
    if (!by) { S.error = 'Enter your name to sign off.'; draw(); return; }
    setUserName(by); S.busy = true;
    postJson('/api/wizard/signoff', { site: plan, device: S.device, stage: S.stage, by: by, notes: root.querySelector('#wzNotes').value, reviewed: root.querySelector('#wzC1').checked, plansMatch: root.querySelector('#wzC2').checked })
      .then(function (w) { S.W[plan] = w; S.signOpen = false; S.error = ''; })
      .catch(function (e) { S.error = e.message; })
      .then(function () { S.busy = false; draw(); });
  }

  function onClick(e) {
    var t = e.target.closest('button'); if (!t || t.disabled) return;
    var p = S.plan;
    if (t.dataset.stage) {
      if (t.dataset.stage === S.stage) return;
      S.stage = t.dataset.stage; S.signOpen = false; S.overrideOpen = false; S.error = ''; S.pick = ''; S.check = {}; S.screen = {};
      try { sessionStorage.setItem(STAGE_KEY, S.stage); } catch (e2) { }
      return load();
    }
    if (t.dataset.ignoreOpen) { S.ignoreOpen = +t.dataset.ignoreOpen; S.error = ''; }
    else if ('ignoreCancel' in t.dataset) { S.ignoreOpen = 0; S.error = ''; }
    else if (t.dataset.ignoreConfirm) { return ignore(+t.dataset.ignoreConfirm, false); }
    else if (t.dataset.ignoreUndo) { return ignore(+t.dataset.ignoreUndo, true); }
    else if (t.dataset.override) { S.overrideOpen = t.dataset.override === 'open'; S.error = ''; }
    else if (t.dataset.plan) { S.plan = t.dataset.plan; S.signOpen = false; S.overrideOpen = false; S.error = ''; }
    else if (t.dataset.go) { setStep(p, +t.dataset.go); S.signOpen = false; S.error = ''; }
    else if (t.dataset.set) { setStep(p, +t.dataset.set); }
    else if ('back' in t.dataset) { setStep(p, Math.max(1, stepOf(p) - 1)); S.signOpen = false; S.error = ''; }
    else if ('next' in t.dataset) { setStep(p, Math.min(4, stepOf(p) + 1)); S.error = ''; }
    else if (t.dataset.act === 'diff') { S.diff = !S.diff; }
    else if (t.dataset.act) { return act(t.dataset.act); }
    else if (t.dataset.sign === 'open') { S.signOpen = true; }
    else if (t.dataset.sign === 'cancel') { S.signOpen = false; }
    else if (t.dataset.sign === 'confirm') { return confirmSignOff(); }
    else return;
    draw();
  }

  function onChange(e) {
    if (e.target.id === 'wzC1' || e.target.id === 'wzC2') {
      var ok = root.querySelector('#wzC1').checked && root.querySelector('#wzC2').checked;
      root.querySelector('#wzConfirm').disabled = !ok;
    } else if (e.target.id === 'wzCmp') { S.pick = e.target.value; }
    else if (e.target.id === 'wzScreen') { S.screen[S.plan] = e.target.value; draw(); }
  }

  window.AskBlueWizard = {
    init: function (opts) {
      root = opts.root; onRunStarted = opts.onRunStarted; onPlanShown = opts.onPlanShown;
      root.addEventListener('click', onClick);
      root.addEventListener('change', onChange);
      try { var kept = sessionStorage.getItem(PLAN_KEY); if (SITES.indexOf(kept) >= 0) S.plan = kept; if (sessionStorage.getItem(STAGE_KEY) === 'prod') S.stage = 'prod'; } catch (e) { }
    },
    show: function (device) {
      if (device !== S.device) { S.device = device; S.W = null; S.signOpen = false; S.overrideOpen = false; S.ignoreOpen = 0; S.error = ''; S.pick = ''; S.check = {}; S.screen = {}; root.innerHTML = ''; }
      return load();
    },
  };
})();
