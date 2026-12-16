const NAMES = { medical: 'Medical', dental: 'Dental', vision: 'Vision' };

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const when = (iso) => (iso ? `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC` : '—');
const pretty = (n) => { const t = n.replace(/-/g, ' '); return t.charAt(0).toUpperCase() + t.slice(1); };
const pct = (a, b) => (b ? `${Math.round((a / b) * 1000) / 10}%` : '—');

function metricsRow(label, m) {
    return `<tr><td class="l">${esc(label)}</td><td>${m.total}</td><td class="ok">${m.passed}</td><td class="${m.failed ? 'bad' : ''}">${m.failed}</td><td>${m.skipped}</td><td>${m.flaky}</td><td>${m.notRun}</td><td>${pct(m.passed, m.total)}</td></tr>`;
}

function buildHtml(d) {
    const name = NAMES[d.site];
    const c = d.cmp, o = d.overall;
    const verdict = c.failed ? `${c.failed} difference${c.failed === 1 ? '' : 's'} found` : 'No differences found';
    const signed = d.signOff ? `Signed off by ${esc(d.signOff.by)}, ${esc(when(d.signOff.at))}${d.signOff.notes ? `. Notes: ${esc(d.signOff.notes)}` : ''}` : 'Not signed off';
    const migration = d.migration ? `Marked complete by ${esc(d.migration.by)}, ${esc(when(d.migration.at))}` : 'Not marked complete';
    const tiles = [['Total tests', o.total], ['Passed', o.passed, 'ok'], ['Failed', o.failed, o.failed ? 'bad' : ''], ['Skipped', o.skipped], ['Flaky', o.flaky], ['Not run', o.notRun], ['Pass rate', pct(o.passed, o.total)]];
    const failures = d.failures.length
        ? `<h2>Failed tests</h2><table><thead><tr><th>Test</th><th>Reason (first lines)</th></tr></thead><tbody>${d.failures.map((f) => `<tr><td class="l">${esc(f.title)}</td><td class="err">${esc(String(f.error || '').split('\n').filter((x) => x.trim()).slice(0, 3).join(' · ').slice(0, 400))}</td></tr>`).join('')}</tbody></table>`
        : '';
    const screens = d.screens.map((s) => `<section class="shot"><h3>${esc(pretty(s.name))}</h3><div class="trio">` +
        [['On-Prem capture', s.expected], ['AWS', s.actual], ['Differences (markup)', s.diff]].map(([label, src]) => `<figure><figcaption>${label}</figcaption>${src ? `<img src="${src}" alt="${esc(label)}">` : '<div class="none">No image</div>'}</figure>`).join('') +
        '</div></section>').join('');
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(name)} post validation report</title><style>
*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#14202E;font-size:11px;margin:0}
h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:22px 0 8px;border-bottom:2px solid #D9E0E8;padding-bottom:4px}h3{font-size:12px;margin:0 0 6px}
.muted{color:#4A5868}.eyebrow{font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#0B5CAD}
.meta{display:grid;grid-template-columns:repeat(2,1fr);gap:4px 24px;margin:12px 0}.meta div b{display:inline-block;min-width:120px;color:#4A5868;font-weight:600}
.verdict{display:inline-block;padding:4px 12px;border-radius:12px;font-weight:700;font-size:12px;background:#E4F4EB;color:#0F5C37}.verdict.bad{background:#FBE9E9;color:#A32020}
.tiles{display:flex;gap:8px;margin:10px 0}.tile{flex:1;background:#EEF1F5;border-radius:6px;padding:8px 10px}.tile .k{font-size:9px;color:#4A5868}.tile .v{font-size:20px;font-weight:700}
.tile .v.ok,td.ok{color:#17794A}.tile .v.bad,td.bad{color:#A32020;font-weight:700}
table{width:100%;border-collapse:collapse;font-size:10.5px}th{text-align:left;color:#4A5868;border-bottom:2px solid #D9E0E8;padding:6px}td{padding:6px;border-bottom:1px solid #D9E0E8}td.l{font-weight:600}td.err{color:#4A5868;font-size:9.5px}
.shot{break-inside:avoid;page-break-inside:avoid;margin:0 0 16px}.shotwrap{break-before:page}
.trio{display:flex;gap:8px}figure{flex:1;margin:0;min-width:0}figcaption{font-size:9.5px;font-weight:700;color:#4A5868;margin-bottom:3px}
img{width:100%;height:auto;max-height:150mm;object-fit:contain;object-position:top;border:1px solid #D9E0E8}.none{border:1px dashed #8A97A8;padding:20px;text-align:center;color:#4A5868}
</style></head><body>
<div class="eyebrow">AskBlue plan finders · Migration validation</div><h1>${esc(name)} plan finder: post validation report</h1>
<div class="muted">${d.stage === 'staging' ? 'Staging' : 'Production'} · Generated ${esc(when(d.generatedAt))}</div>
<div class="meta"><div><b>Result</b><span class="verdict ${c.failed ? 'bad' : ''}">${esc(verdict)}</span></div><div><b>AWS run</b>${esc(when(c.comparedAt))}${d.run ? ` · ${esc(d.run.dir)}` : ''}</div>
<div><b>On-Prem URL</b>${esc(d.urls.onprem)}</div><div><b>AWS URL</b>${esc(d.urls.aws)}</div>
<div><b>Compared against</b>${c.capture ? `${esc(when(c.capture.captured_at))} · ${esc(c.capture.label || `${name} baseline`)} (${c.capture.shot_count} pages)` : '—'}</div><div><b>Migration</b>${migration}</div>
<div><b>Sign-off</b>${signed}</div>${d.override ? `<div><b>Staging override</b>${esc(d.override.by)}, ${esc(when(d.override.at))}: ${esc(d.override.reason)}</div>` : ''}${d.urls.aws === d.urls.onprem ? '<div class="bad"><b>Warning</b>On-Prem and AWS URLs are identical.</div>' : ''}</div>
<h2>Metrics: ${esc(name)} plan finder</h2>
<div class="tiles">${tiles.map(([k, v, cls]) => `<div class="tile"><div class="k">${k}</div><div class="v ${cls || ''}">${v}</div></div>`).join('')}</div>
<table><thead><tr><th>Check group</th><th>Total</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Flaky</th><th>Not run</th><th>Pass rate</th></tr></thead><tbody>${metricsRow(`${name} (all tests)`, o)}${d.groups.map((g) => metricsRow(g.name, g)).join('')}</tbody></table>
<p class="muted" style="margin-top:6px">A test can belong to several check groups, so group totals add up to more than the overall total. "Not run" counts tests in this plan finder that the latest AWS run did not record.</p>
${failures}
<div class="shotwrap"><h2>Side-by-side comparison with markups (${d.screens.length} screens)</h2>
<p class="muted" style="margin-bottom:10px">Left: On-Prem capture. Middle: AWS. Right: the differences highlighted by the comparison.</p>${screens || '<p class="muted">No screenshots were saved for this run.</p>'}</div>
</body></html>`;
}

module.exports = { buildHtml };
