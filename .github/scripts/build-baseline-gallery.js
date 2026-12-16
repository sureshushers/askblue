#!/usr/bin/env node
// Builds a gallery of every baseline screenshot, grouped by tool, with each page's name, plan/season and inventory counts.
//
//   node .github/scripts/build-baseline-gallery.js     -> writes baselines/index.html (open it in a browser; image paths are relative)
//
// The local dashboard also serves it live at /baselines/ (the "View baseline screenshots" button on the Baseline tabs).
// Shows the newest On-Prem capture of each tool; /baselines/?medical=<capture folder> picks an earlier one.
// Captures are indexed in baselines/baselines.db (utils/baseline-db.js).
const fs = require('fs');
const path = require('path');
const bdb = require('../../utils/baseline-db.js');

const SITES = [['medical', 'Medical'], ['dental', 'Dental'], ['vision', 'Vision']];
const WIZARD_ORDER = {
    medical: ['welcome', 'intro', 'about-you', 'health-needs', 'upcoming-care', 'medications', 'budget'],
    dental: ['welcome', 'about-you', 'future-needs', 'dental-costs', 'orthodontics'],
    vision: ['welcome', 'about-you', 'future-needs', 'frames-and-lenses', 'contact-lenses', 'vision-costs'],
};
const PLAN_ORDER = ['standard', 'basic', 'focus', 'high'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const words = (s) => s.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

/** "summary-retired-medicare-standard-open" -> { group, title, key } */
function describe(site, name) {
    if (name.startsWith('wizard-')) {
        const page = name.slice(7);
        const i = WIZARD_ORDER[site].indexOf(page);
        return { group: 'Questionnaire pages', title: words(page), key: [0, i < 0 ? 99 : i, name] };
    }
    const m = /^summary-(?:(retired-medicare)-)?(standard|basic|focus|high)(?:-(cost-options))?-(open|closed)$/.exec(name);
    if (!m) return { group: 'Summary', title: words(name.replace(/^summary-/, '')), key: [1, 0, name] };
    const [, retired, plan, tab, season] = m;
    const planName = { standard: 'Standard Option', basic: 'Basic Option', focus: 'FEP Blue Focus (FBF)', high: 'High Option' }[plan];
    const title = `${planName}${tab ? ' - Cost Options tab' : ''}`;
    return {
        group: retired ? 'Summary - retired + Medicare (monthly rates)' : 'Summary - plan recommendation',
        title,
        season: season === 'open' ? 'Open Season' : 'Closed Season',
        key: [retired ? 2 : 1, PLAN_ORDER.indexOf(plan) * 10 + (tab ? 5 : 0) + (season === 'open' ? 0 : 1), name],
    };
}

function cmpKey(a, b) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; return 0; }

/** Reads <root>/baselines and returns the gallery HTML. `base` prefixes the image URLs ('' = relative to the HTML file). */
function build(root, base = '', query = {}) {
    let total = 0;
    const caps = bdb.withDb(root, (d) => Object.fromEntries(SITES.map(([site]) => [site, bdb.listCaptures(d, site)])));
    const live = !!base; // the capture picker and history link need the dashboard server
    const sections = SITES.map(([site, label]) => {
        const all = caps[site];
        const chosen = all.find((c) => c.folder === query[site]) || all.find((c) => c.environment === 'onprem') || all[0];
        const sdir = chosen ? bdb.captureDir(root, site, chosen.folder) : path.join(root, 'baselines', `baseline-${site}`, 'none');
        const pngs = fs.existsSync(sdir) ? fs.readdirSync(sdir).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4)) : [];
        const items = pngs.map((name) => {
            let inv = null;
            try { inv = JSON.parse(fs.readFileSync(path.join(sdir, `${name}.inventory.json`), 'utf8')); } catch { /* png only */ }
            return { name, ...describe(site, name), inv, mtime: chosen ? new Date(chosen.captured_at) : fs.statSync(path.join(sdir, `${name}.png`)).mtime };
        }).sort((a, b) => cmpKey(a.key, b.key));
        total += items.length;
        const groups = [];
        items.forEach((it) => { let g = groups.find((x) => x.name === it.group); if (!g) groups.push(g = { name: it.group, items: [] }); g.items.push(it); });
        const cards = (g) => g.items.map((it) => {
            const url = `${base}baseline-${site}/${chosen.folder}/${encodeURIComponent(it.name)}.png`;
            const stats = it.inv
                ? `${it.inv.images.length} images &middot; ${it.inv.links.length} links (${it.inv.links.filter((l) => l.kind === 'external' || l.kind === 'pdf').length} external) &middot; h1: ${esc(it.inv.h1 || '-')}`
                : 'no inventory file (screenshot only)';
            const fails = it.inv && (it.inv.requestFailures || []).length ? `<div class="warn">Known issue: ${esc(it.inv.requestFailures.join(', '))}</div>` : '';
            return `<figure class="card">
  <a href="${url}" target="_blank" rel="noopener" class="shot"><img loading="lazy" src="${url}" alt="${esc(`${label} - ${it.title} ${it.season || ''}`)}"></a>
  <figcaption><strong>${esc(it.title)}</strong>${it.season ? `<span class="pill ${it.season.startsWith('Open') ? 'open' : 'closed'}">${it.season}</span>` : ''}
    <div class="meta">${stats}</div>${fails}
    <div class="meta file">${esc(it.name)}.png &middot; ${esc(it.mtime.toISOString().slice(0, 16).replace('T', ' '))} UTC &middot; <a href="${url}" target="_blank" rel="noopener">full size</a></div></figcaption>
</figure>`;
        }).join('\n');
        const body = groups.length
            ? groups.map((g) => `<h3>${esc(g.name)} <span class="count">${g.items.length}</span></h3><div class="grid">${cards(g)}</div>`).join('\n')
            : '<p class="empty">No baseline captured yet. In the dashboard, open this tool\'s Baseline tab, choose On-Prem, tick "Capture baseline" and run.</p>';
        const picker = live && all.length ? `<form class="pick" method="get" action="${base}">${SITES.filter(([o]) => o !== site).map(([o]) => (query[o] ? `<input type="hidden" name="${o}" value="${esc(query[o])}">` : '')).join('')}<label>Capture <select name="${site}" onchange="this.form.submit()">${all.map((c) => `<option value="${c.folder}"${chosen && c.folder === chosen.folder ? ' selected' : ''}>${esc(c.captured_at.slice(0, 16).replace('T', ' '))} UTC &middot; ${c.environment === 'aws' ? 'AWS' : 'On-Prem'}${c.label ? ' &middot; ' + esc(c.label) : ''} (${c.shot_count})</option>`).join('')}</select></label></form>` : '';
        const when = chosen ? `<p class="meta">Captured ${esc(chosen.captured_at.slice(0, 16).replace('T', ' '))} UTC from ${chosen.environment === 'aws' ? 'AWS' : 'On-Prem'}${chosen.base_url ? ` (${esc(chosen.base_url)})` : ''}${chosen.label ? ` &middot; ${esc(chosen.label)}` : ''} &middot; folder <code>${chosen.folder}</code></p>` : '';
        return { site, label, count: items.length, html: `<section id="${site}"><h2>${label} <span class="count">${items.length} pages</span></h2>${picker}${when}${body}</section>` };
    });

    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AskBlue baseline screenshots</title>
<style>
  :root { --navy:#00294b; --brand:#0d6fb8; --rule:#d7dee6; --bg:#f3f5f8; --muted:#5b6b7b; }
  * { box-sizing: border-box } body { margin:0; font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif; background:var(--bg); color:#1b2733 }
  header { position:sticky; top:0; z-index:5; background:var(--navy); color:#fff; padding:12px 24px; display:flex; gap:24px; align-items:center; flex-wrap:wrap }
  header h1 { font-size:17px; margin:0 12px 0 0 } header a { color:#cfe6fa; text-decoration:none; font-weight:600 } header a:hover { color:#fff }
  header label { margin-left:auto; font-size:13px; color:#cfe6fa }
  main { max-width:1500px; margin:0 auto; padding:8px 24px 64px }
  h2 { margin:36px 0 4px; color:var(--navy); font-size:22px } h3 { margin:22px 0 10px; font-size:15px; color:var(--navy) }
  .count { font-weight:500; font-size:12px; color:var(--muted); margin-left:6px }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:16px }
  .card { margin:0; background:#fff; border:1px solid var(--rule); border-radius:10px; overflow:hidden; display:flex; flex-direction:column }
  .shot { display:block; max-height:340px; overflow:hidden; background:#e8edf2; border-bottom:1px solid var(--rule); position:relative }
  .shot img { display:block; width:100%; height:auto }
  body.full .shot { max-height:none }
  .shot::after { content:""; position:absolute; left:0; right:0; bottom:0; height:36px; background:linear-gradient(transparent,rgba(232,237,242,.95)) } body.full .shot::after { display:none }
  figcaption { padding:10px 12px 12px } .meta { color:var(--muted); font-size:12px; margin-top:3px } .file { font-family:ui-monospace,Menlo,monospace; font-size:11px }
  .meta a { color:var(--brand) } .warn { margin-top:4px; font-size:12px; color:#8a5a00 }
  .pill { margin-left:8px; font-size:11px; font-weight:600; padding:1px 7px; border-radius:999px } .open { background:#dff3e4; color:#17683a } .closed { background:#fdecc8; color:#7a5300 }
  .pick { margin:6px 0 2px } .pick select { font:inherit; padding:3px 6px; max-width:100% }
  .empty { color:var(--muted); background:#fff; border:1px dashed var(--rule); padding:16px; border-radius:8px }
</style></head><body>
<header><h1>AskBlue baseline screenshots</h1>
${sections.map((s) => `<a href="#${s.site}">${s.label} (${s.count})</a>`).join('\n')}
${live ? `<a href="${base}history">All captures &amp; comparisons</a>` : ''}
<label><input type="checkbox" onchange="document.body.classList.toggle('full', this.checked)"> Show full-length pages</label></header>
<main>
${sections.map((s) => s.html).join('\n')}
<p class="meta" style="margin-top:40px">${total} screenshots. Click an image for the full-size page. Each tool shows one dated capture from <code>baselines/</code>. Compare runs keep their expected / actual images too: see the history page.</p>
</main></body></html>`;
}

module.exports = { build };

if (require.main === module) {
    const root = path.resolve(__dirname, '..', '..');
    const out = path.join(root, 'baselines', 'index.html');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, build(root));
    console.log(`Wrote ${path.relative(root, out)}`);
}
