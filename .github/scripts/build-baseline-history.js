const fs = require('fs');
const bdb = require('../../utils/baseline-db.js');

const SITES = [['medical', 'Medical'], ['dental', 'Dental'], ['vision', 'Vision']];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const when = (iso) => (iso ? esc(iso.slice(0, 16).replace('T', ' ')) + ' UTC' : '-');
const envName = (e) => (e === 'aws' ? 'AWS' : 'On-Prem');
const stageName = (s) => (s === 'staging' ? 'Staging' : 'Production');
const sizeName = (d) => (d === 'phone' ? 'Mobile' : 'Desktop');

const STYLE = `<style>
  :root { --navy:#00294b; --brand:#0d6fb8; --rule:#d7dee6; --bg:#f3f5f8; --muted:#5b6b7b; }
  * { box-sizing: border-box } body { margin:0; font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif; background:var(--bg); color:#1b2733 }
  header { position:sticky; top:0; z-index:5; background:var(--navy); color:#fff; padding:12px 24px; display:flex; gap:24px; align-items:center; flex-wrap:wrap }
  header h1 { font-size:17px; margin:0 12px 0 0 } header a { color:#cfe6fa; text-decoration:none; font-weight:600 } header a:hover { color:#fff }
  main { max-width:1500px; margin:0 auto; padding:8px 24px 64px } h2 { margin:30px 0 8px; color:var(--navy); font-size:20px } h3 { margin:18px 0 6px; color:var(--navy); font-size:15px }
  table { width:100%; border-collapse:collapse; background:#fff; border:1px solid var(--rule); border-radius:8px; overflow:hidden }
  th, td { text-align:left; padding:7px 10px; border-bottom:1px solid var(--rule); vertical-align:top } th { background:#eaf0f6; color:var(--navy); font-size:12px; text-transform:uppercase; letter-spacing:.03em }
  a { color:var(--brand) } .muted { color:var(--muted) } .empty { color:var(--muted); background:#fff; border:1px dashed var(--rule); padding:14px; border-radius:8px }
  .pill { font-size:11px; font-weight:600; padding:1px 8px; border-radius:999px } .passed { background:#dff3e4; color:#17683a } .failed, .timedOut, .interrupted { background:#fbe0dd; color:#9a2a1c } .running, .skipped { background:#fdecc8; color:#7a5300 }
  button.del { font:inherit; font-size:12px; color:#9a2a1c; background:none; border:1px solid #e8b9b3; border-radius:6px; padding:1px 8px; cursor:pointer } button.del:hover { background:#fbe0dd }
  .pair { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:8px } .pair figure { margin:0; background:#fff; border:1px solid var(--rule); border-radius:8px; overflow:hidden }
  .pair figcaption { padding:6px 10px; font-size:12px; color:var(--muted); border-bottom:1px solid var(--rule) } .pair img { display:block; width:100%; height:auto } .pair.phone { max-width:800px }
  .res { background:#fff; border:1px solid var(--rule); border-radius:8px; padding:10px 14px; margin:10px 0 } pre { white-space:pre-wrap; font:12px/1.4 ui-monospace,Menlo,monospace; background:#f6f8fa; padding:8px; border-radius:6px; margin:6px 0 0 }
</style>`;

const head = (title, links) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>${STYLE}</head><body>
<header><h1>${esc(title)}</h1>${links}</header><main>`;
const NAV = '<a href="/baselines/">Baseline screenshots</a><a href="/baselines/history">Captures &amp; comparisons</a><a href="/">Dashboard</a>';

function history(root) {
    const data = bdb.withDb(root, (d) => ({
        captures: bdb.listCaptures(d),
        comparisons: bdb.listComparisons(d),
    }));
    const sections = SITES.map(([site, label]) => {
        const caps = data.captures.filter((c) => c.site === site);
        const comps = data.comparisons.filter((c) => c.site === site);
        const capRows = caps.map((c) => `<tr>
  <td>${when(c.captured_at)}</td><td>${sizeName(c.device)}${c.device === 'phone' ? ` ${esc((c.screen || '390x844').replace('x', '×'))}` : ''}</td><td>${stageName(c.stage)}</td><td>${envName(c.environment)}</td><td>${esc(c.label || '')}</td><td>${c.shot_count}</td>
  <td class="muted">${esc(c.commit_sha || '')}</td>
  <td><a href="/baselines/?${site}=${c.folder}">View</a> &middot; <button class="del" data-kind="capture" data-site="${site}" data-folder="${c.folder}">Delete</button></td></tr>`).join('');
        const compRows = comps.map((c) => `<tr>
  <td>${when(c.compared_at)}</td><td>${sizeName(c.device)}</td><td>${stageName(c.stage)}</td><td>${envName(c.environment)}</td>
  <td>${c.baseline_folder ? `${when(c.baseline_captured_at)}${c.baseline_label ? ' &middot; ' + esc(c.baseline_label) : ''}` : '<span class="muted">capture deleted</span>'}</td>
  <td><span class="pill ${c.status}">${c.status}</span> ${c.passed} passed, ${c.failed} failed${c.skipped ? `, ${c.skipped} skipped` : ''}</td>
  <td><a href="/baselines/comparison?site=${site}&folder=${c.folder}">Side by side</a> &middot; <button class="del" data-kind="comparison" data-site="${site}" data-folder="${c.folder}">Delete</button></td></tr>`).join('');
        return `<h2>${label}</h2>
<h3>Baseline captures</h3>${caps.length ? `<table><tr><th>Captured</th><th>Size</th><th>Stage</th><th>Environment</th><th>Label</th><th>Screenshots</th><th>Commit</th><th></th></tr>${capRows}</table>` : '<p class="empty">None yet. On the dashboard, capture it in step 1 of AWS Migration Tests.</p>'}
<h3>Post-migration comparisons</h3>${comps.length ? `<table><tr><th>Compared</th><th>Size</th><th>Stage</th><th>Environment</th><th>Against baseline captured</th><th>Result</th><th></th></tr>${compRows}</table>` : '<p class="empty">No comparison runs yet.</p>'}`;
    }).join('\n');
    return `${head('Baseline captures & comparisons', NAV)}${sections}
<p class="muted" style="margin-top:36px">Indexed in <code>baselines/baselines.db</code>. A comparison can use any capture, so the baseline and the post-migration run do not have to happen together.
Deleting a capture removes its screenshots; comparisons that used it stay and show "capture deleted".</p></main>
<script>
document.addEventListener('click', function (e) {
  var b = e.target.closest('button.del'); if (!b) return;
  if (!confirm('Delete this ' + b.dataset.kind + ' and its saved screenshots? This cannot be undone.')) return;
  fetch('/api/baseline/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: b.dataset.kind, site: b.dataset.site, folder: b.dataset.folder }) })
    .then(function (r) { return r.json(); }).then(function (res) { if (res.ok) location.reload(); else alert(res.error || 'Could not delete.'); });
});
</script></body></html>`;
}

function comparison(root, site, folder) {
    const out = bdb.withDb(root, (d) => {
        const row = d.prepare('SELECT * FROM comparisons WHERE site = ? AND folder = ?').get(site, folder);
        if (!row) return null;
        const base = row.baseline_capture_id ? d.prepare('SELECT * FROM captures WHERE id = ?').get(row.baseline_capture_id) : null;
        return { row, base, results: bdb.comparisonResults(d, row.id) };
    });
    if (!out) return null;
    const { row, base, results } = out;
    const url = (rel) => `/baselines/${rel.split(/[\\/]/).map(encodeURIComponent).join('/')}`;
    const items = results.map((r) => {
        const pairs = [];
        for (const img of r.images) {
            const m = /^(.*)-side-by-side-expected\.png$/.exec(img.name);
            if (!m) continue;
            const actual = r.images.find((i) => i.name === `${m[1]}-side-by-side-actual.png`);
            if (actual) pairs.push({ name: m[1], expected: img, actual });
        }
        const figs = pairs.map((p) => `<h3>${esc(p.name)}</h3><div class="pair${r.device === 'phone' ? ' phone' : ''}">
  <figure><figcaption>Baseline${base ? ` &middot; captured ${when(base.captured_at)}` : ''}</figcaption><a href="${url(p.expected.rel_path)}" target="_blank" rel="noopener"><img loading="lazy" src="${url(p.expected.rel_path)}" alt="baseline ${esc(p.name)}"></a></figure>
  <figure><figcaption>${envName(row.environment)} &middot; compared ${when(row.compared_at)}</figcaption><a href="${url(p.actual.rel_path)}" target="_blank" rel="noopener"><img loading="lazy" src="${url(p.actual.rel_path)}" alt="current ${esc(p.name)}"></a></figure></div>`).join('');
        return `<div class="res"><strong>${r.device === 'phone' ? 'Mobile &middot; ' : ''}${esc(r.test_title)}</strong> <span class="pill ${r.status}">${r.status}</span>${r.ignored ? ` <span class="pill skipped">ignored</span> <span class="muted">by ${esc(r.ignored.by)}, ${when(r.ignored.at)}: ${esc(r.ignored.reason)}</span>` : ''}
${r.notes ? `<pre>${esc(r.notes)}</pre>` : ''}${r.error ? `<pre>${esc(r.error)}</pre>` : ''}${figs}</div>`;
    }).join('');
    const title = `${site} comparison, ${row.compared_at.slice(0, 16).replace('T', ' ')} UTC`;
    return `${head(title, NAV)}<h2>${esc(site)} ${sizeName(row.device).toLowerCase()} on ${stageName(row.stage)} ${envName(row.environment)}${row.base_url ? ` <span class="muted">${esc(row.base_url)}</span>` : ''}</h2>
<p>Compared ${when(row.compared_at)} against the baseline ${base ? `captured ${when(base.captured_at)}${base.label ? ' (' + esc(base.label) + ')' : ''}` : '<span class="muted">(capture deleted)</span>'}.
<span class="pill ${row.status}">${row.status}</span> ${row.passed} passed, ${row.failed} failed${row.skipped ? `, ${row.skipped} skipped` : ''}.</p>
${items || '<p class="empty">No test results were recorded for this run.</p>'}</main></body></html>`;
}

module.exports = { history, comparison };
