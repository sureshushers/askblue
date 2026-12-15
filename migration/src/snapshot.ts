/**
 * Migration snapshot: crawls one site, records per-page state, a link inventory and infra facts,
 * and writes them to migration/assets/baseline/<site>/<label>/.
 *
 * Usage (Node 22+, no build step):
 *   node migration/src/snapshot.ts --site dental --label baseline-a
 *   node migration/src/snapshot.ts --site dental --label post --base-url https://aws-host/ --resolve askblue.bcbsfepdental.com=1.2.3.4
 *
 * --resolve pins the browser to an IP (Chromium host-resolver-rules). Link checks and infra HTTP
 * checks use Node/Playwright request clients, which do NOT honour it.
 */
import { chromium, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { flows, type Variant } from './flows.ts';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import * as dns from 'node:dns/promises';
import * as tls from 'node:tls';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

type SiteConfig = {
  baseUrl: string; crawlHosts: string[]; ownDomains: string[]; bcbsaDomains: string[];
  seeds: string[]; maxPages: number;
};
type LinkClass = 'own' | 'bcbsa' | 'external' | 'mailto' | 'tel' | 'other';

const args = Object.fromEntries(
  process.argv.slice(2).reduce<string[][]>((acc, a, i, all) => {
    if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']);
    return acc;
  }, []),
);
const siteName: string = args.site;
const label: string = args.label ?? 'baseline-a';
const sites: Record<string, SiteConfig> = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../config/sites.json'), 'utf8'),
);
if (!sites[siteName]) { console.error(`Unknown --site. Use one of: ${Object.keys(sites).join(', ')}`); process.exit(1); }
const cfg: SiteConfig = { ...sites[siteName], baseUrl: args['base-url'] ?? sites[siteName].baseUrl };
if (args['max-pages']) cfg.maxPages = Number(args['max-pages']);

const outDir = path.join(__dirname, '../assets/baseline', siteName, label);
fs.mkdirSync(path.join(outDir, 'screenshots'), { recursive: true });

const sha1 = (s: string) => crypto.createHash('sha1').update(s).digest('hex');
const csvCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const writeCsv = (file: string, rows: Record<string, unknown>[]) => {
  const cols = rows.length ? Object.keys(rows[0]) : [];
  fs.writeFileSync(path.join(outDir, file), [cols.join(','), ...rows.map(r => cols.map(c => csvCell(r[c])).join(','))].join('\n'));
};
const writeJson = (file: string, data: unknown) => fs.writeFileSync(path.join(outDir, file), JSON.stringify(data, null, 2));
const hostMatches = (host: string, domain: string) => host === domain || host.endsWith('.' + domain);
const stripHash = (u: string) => u.split('#')[0];
const jsonShape = (v: any): any => Array.isArray(v) ? [v.length ? jsonShape(v[0]) : 'empty'] : v && typeof v === 'object'
  ? Object.fromEntries(Object.keys(v).sort().map(k => [k, jsonShape(v[k])])) : typeof v;

function classify(url: string): LinkClass {
  if (url.startsWith('mailto:')) return 'mailto';
  if (url.startsWith('tel:')) return 'tel';
  let host: string;
  try { const u = new URL(url); if (!/^https?:$/.test(u.protocol)) return 'other'; host = u.hostname; } catch { return 'other'; }
  if (cfg.crawlHosts.includes(host) || cfg.ownDomains.some(d => hostMatches(host, d))) return 'own';
  if (cfg.bcbsaDomains.some(d => hostMatches(host, d))) return 'bcbsa';
  return 'external';
}

/** Flags worth surfacing for a lift-and-shift: hardcoded IPs / internal hosts, mixed content. */
function linkFlags(url: string, tag: string, pageUrl: string): string[] {
  const flags: string[] = [];
  try {
    const u = new URL(url);
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname) || /(\.local|\.internal|\.corp|localhost)$/.test(u.hostname)) flags.push('hardcoded-host');
    if (u.protocol === 'http:' && pageUrl.startsWith('https:') && tag !== 'a') flags.push('mixed-content');
  } catch { /* ignore */ }
  return flags;
}

type RawLink = { tag: string; raw: string; url: string; text: string; anchorMissing?: boolean };

type Listeners = { drain: () => Promise<{ consoleErrors: string[]; failedRequests: any[]; apiCalls: any[] }> };

function attachListeners(page: Page): Listeners {
  let consoleErrors: string[] = [];
  let failedRequests: { url: string; error?: string }[] = [];
  let apiCalls: any[] = [];
  let pending: Promise<void>[] = [];
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 300)); });
  page.on('requestfailed', r => failedRequests.push({ url: r.url(), error: r.failure()?.errorText }));
  page.on('response', r => {
    const rt = r.request().resourceType();
    if (rt !== 'xhr' && rt !== 'fetch') return;
    pending.push((async () => {
      let shape: any;
      try { shape = jsonShape(await r.json()); } catch { /* not JSON */ }
      apiCalls.push({ url: r.url(), method: r.request().method(), status: r.status(), shape });
    })());
  });
  return {
    // Returns what was seen since the last drain, so each wizard step gets its own console/network record.
    drain: async () => {
      await Promise.allSettled(pending);
      const out = { consoleErrors, failedRequests,
        apiCalls: apiCalls.filter(a => ['own', 'bcbsa'].includes(classify(a.url))).sort((a, b) => a.url.localeCompare(b.url)) };
      consoleErrors = []; failedRequests = []; apiCalls = []; pending = [];
      return out;
    },
  };
}

/** Records the current state of an already-loaded page: text, hashes, links, screenshot, console/network. */
async function captureState(page: Page, listeners: Listeners, record: any, slugBase: string, withTiming: boolean) {
  let links: RawLink[] = [];
  try {
    record.finalUrl = page.url();
    record.title = await page.title();
    const text = (await page.evaluate(() => document.body?.innerText ?? '')).replace(/\s+/g, ' ').trim();
    const tagString = await page.evaluate(() =>
      Array.from(document.body?.querySelectorAll('*') ?? []).map(e => e.tagName)
        .filter(t => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'LINK'].includes(t)).join('>'));
    record.text = text;
    record.textHash = sha1(text);
    record.domHash = sha1(tagString); // tag structure only: element ids are generated and change run to run
    if (withTiming) {
      record.timing = await page.evaluate(() => {
        const n = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        return n ? { ttfbMs: Math.round(n.responseStart), loadMs: Math.round(n.loadEventEnd) } : null;
      });
    }
    links = await page.evaluate(() => {
      const out: any[] = [];
      document.querySelectorAll('a[href],link[href],script[src],img[src],iframe[src]').forEach((el: any) => {
        const raw = el.getAttribute('href') ?? el.getAttribute('src') ?? '';
        const item: any = { tag: el.tagName.toLowerCase(), raw, url: String(el.href ?? el.src ?? ''),
          text: (el.textContent || el.getAttribute('alt') || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 120) };
        if (item.tag === 'a' && raw.startsWith('#') && raw.length > 1) {
          const id = decodeURIComponent(raw.slice(1));
          item.anchorMissing = !document.getElementById(id) && document.getElementsByName(id).length === 0;
        }
        out.push(item);
      });
      return out;
    });
    record.screenshot = `screenshots/${slugBase}-${sha1(record.url).slice(0, 6)}.png`;
    await page.screenshot({ path: path.join(outDir, record.screenshot), fullPage: true, animations: 'disabled' });
  } catch (e: any) {
    record.error = String(e.message ?? e).split('\n')[0];
  }
  Object.assign(record, await listeners.drain());
  return { record, links };
}

async function capturePage(context: BrowserContext, url: string, depth: number) {
  const page = await context.newPage();
  const listeners = attachListeners(page);
  const record: any = { kind: 'page', url, depth, status: null, finalUrl: null, redirectChain: [], headers: {}, title: '', error: null };
  let result: { record: any; links: RawLink[] };
  try {
    const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    record.status = resp?.status() ?? null;
    record.headers = resp ? await resp.allHeaders() : {};
    let req = resp?.request();
    while (req?.redirectedFrom()) {
      req = req.redirectedFrom()!;
      record.redirectChain.unshift({ url: req.url(), status: (await req.response())?.status() });
    }
    const slug = new URL(page.url()).pathname.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'home';
    result = await captureState(page, listeners, record, slug, true);
  } catch (e: any) {
    record.error = String(e.message ?? e).split('\n')[0];
    Object.assign(record, await listeners.drain());
    result = { record, links: [] };
  }
  await page.close();
  return result;
}

/** Walks one wizard variant: reset to the base URL, run each step, capture the state it lands on. */
async function captureFlowVariant(browser: Browser, variant: Variant) {
  // Fresh context per variant so saved answers/cookies from one path cannot skip steps in the next.
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 1200 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const listeners = attachListeners(page);
  const states: { record: any; links: RawLink[] }[] = [];
  await page.goto(cfg.baseUrl, { waitUntil: 'networkidle', timeout: 45000 });
  await listeners.drain(); // the start page itself is captured by the crawl
  for (const [i, step] of variant.steps.entries()) {
    const record: any = { kind: 'flow-state', variant: variant.name, step: step.name, order: i + 1,
      url: `${cfg.baseUrl}#flow:${variant.name}:${step.name}`, depth: null, status: null, finalUrl: null, redirectChain: [], headers: {}, title: '', error: null };
    process.stdout.write(`[flow ${variant.name}] ${step.name} ... `);
    try {
      await step.run(page);
      await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
      const st = await captureState(page, listeners, record, `flow_${variant.name}_${String(i + 1).padStart(2, '0')}_${step.name}`, false);
      console.log(st.record.error ? `ERROR ${st.record.error}` : 'ok');
      states.push(st);
    } catch (e: any) {
      record.error = `step failed: ${String(e.message ?? e).split('\n')[0]}`;
      Object.assign(record, await listeners.drain());
      try { record.screenshot = `screenshots/flow_${variant.name}_${String(i + 1).padStart(2, '0')}_${step.name}-FAILED.png`;
        await page.screenshot({ path: path.join(outDir, record.screenshot), fullPage: true }); } catch { /* ignore */ }
      console.log(`ERROR ${record.error}`);
      states.push({ record, links: [] });
      break; // later steps depend on this one
    }
  }
  await ctx.close();
  return states;
}

/** One request chain with manual redirects; HEAD first, GET fallback (some WAFs 503 on HEAD). */
async function checkUrl(context: BrowserContext, url: string, deep: boolean) {
  const result: any = { url, finalUrl: url, status: null, redirects: 0, chain: [], ms: 0, contentType: '', result: 'ok', error: '' };
  const t0 = Date.now();
  try {
    let current = url;
    for (let hop = 0; hop < 10; hop++) {
      let res = await context.request.fetch(current, { method: 'HEAD', maxRedirects: 0, failOnStatusCode: false, timeout: 20000 });
      if (res.status() >= 400 || deep) res = await context.request.fetch(current, { method: 'GET', maxRedirects: 0, failOnStatusCode: false, timeout: 20000 });
      const status = res.status();
      const loc = res.headers()['location'];
      if (status >= 300 && status < 400 && loc) {
        result.chain.push({ url: current, status });
        current = new URL(loc, current).toString();
        result.redirects++;
        continue;
      }
      result.status = status;
      result.finalUrl = current;
      result.contentType = res.headers()['content-type'] ?? '';
      if (deep && /html/.test(result.contentType)) {
        const body = await res.text();
        result.landingTitle = (body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').replace(/\s+/g, ' ').trim();
        result.landingFingerprint = sha1(body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      }
      break;
    }
    if (result.status === null) { result.result = 'error'; result.error = 'too many redirects'; }
    else if (result.status === 403 || result.status === 429) result.result = 'blocked';
    else if (result.status >= 400) result.result = 'broken';
    else if (result.redirects > 0) result.result = 'redirect';
  } catch (e: any) {
    result.result = 'error';
    result.error = String(e.message ?? e).split('\n')[0].slice(0, 200);
  }
  result.ms = Date.now() - t0;
  return result;
}

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

async function infraChecks(homeHeaders: Record<string, string>) {
  const host = new URL(cfg.baseUrl).hostname;
  const infra: any = { host, dns: {}, tls: null, redirects: {}, securityHeaders: {}, files: {} };
  for (const [k, fn] of [['a', () => dns.resolve4(host)], ['cname', () => dns.resolveCname(host)]] as const) {
    try { infra.dns[k] = (await fn()).sort(); } catch (e: any) { infra.dns[k] = `error: ${e.code ?? e.message}`; }
  }
  infra.tls = await new Promise(resolve => {
    const s = tls.connect({ host, port: 443, servername: host, timeout: 15000 }, () => {
      const cert: any = s.getPeerCertificate(true);
      const chain: string[] = []; let c = cert; const seen = new Set();
      while (c && !seen.has(c.fingerprint256)) { seen.add(c.fingerprint256); chain.push(c.subject?.CN ?? c.subject?.O ?? '?'); c = c.issuerCertificate; }
      resolve({ protocol: s.getProtocol(), cipher: s.getCipher()?.name, subject: cert.subject?.CN, issuer: cert.issuer?.O,
        validFrom: cert.valid_from, validTo: cert.valid_to, san: cert.subjectaltname, chain });
      s.end();
    });
    s.on('error', e => resolve({ error: e.message }));
    s.on('timeout', () => { resolve({ error: 'timeout' }); s.destroy(); });
  });
  const probe = async (u: string) => {
    try { const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(15000) }); return { status: r.status, location: r.headers.get('location') }; }
    catch (e: any) { return { error: String(e.cause?.code ?? e.message) }; }
  };
  const origin = `https://${host}`;
  infra.redirects = {
    'http->https': await probe(`http://${host}/`),
    'trailing-slash-off': await probe(`${origin}/index`),
    'www': await probe(`https://www.${host}/`),
  };
  for (const h of ['strict-transport-security', 'content-security-policy', 'x-frame-options', 'x-content-type-options',
    'referrer-policy', 'permissions-policy', 'cache-control', 'server', 'via']) infra.securityHeaders[h] = homeHeaders[h] ?? null;
  for (const f of ['/robots.txt', '/sitemap.xml', '/favicon.ico']) {
    try {
      const r = await fetch(origin + f, { signal: AbortSignal.timeout(15000) });
      const body = Buffer.from(await r.arrayBuffer());
      infra.files[f] = { status: r.status, bytes: body.length, hash: sha1(body.toString('binary')) };
    } catch (e: any) { infra.files[f] = { error: String(e.cause?.code ?? e.message) }; }
  }
  return infra;
}

(async () => {
  const started = new Date();
  const launchArgs: string[] = [];
  if (args.resolve) {
    const [h, ip] = args.resolve.split('=');
    launchArgs.push(`--host-resolver-rules=MAP ${h} ${ip}`);
  }
  const browser = await chromium.launch({ channel: 'chrome', headless: !args.headed, args: launchArgs });
  const context = await browser.newContext({ viewport: { width: 1500, height: 1200 }, ignoreHTTPSErrors: true });

  // ---- crawl ----
  const norm = (u: string) => { const x = new URL(stripHash(u)); return x.toString(); };
  const queue: { url: string; depth: number }[] = cfg.seeds.map(s => ({ url: norm(new URL(s, cfg.baseUrl).toString()), depth: 0 }));
  const seen = new Set(queue.map(q => q.url));
  const pages: any[] = [];
  const allLinks: any[] = [];
  /** Adds a state's links to the inventory; crawl pages also queue their own-host links. */
  const ingestLinks = (record: any, links: RawLink[], depth: number, enqueue: boolean) => {
    const source = record.kind === 'flow-state' ? record.url : record.finalUrl ?? record.url;
    for (const l of links) {
      const cls = classify(l.url);
      allLinks.push({ sourcePage: source, tag: l.tag, text: l.text, target: l.url, raw: l.raw, class: cls,
        anchorMissing: l.anchorMissing ?? false, flags: linkFlags(l.url, l.tag, record.finalUrl ?? record.url).join('|') });
      if (enqueue && l.tag === 'a' && cls === 'own' && !l.anchorMissing) {
        try {
          const n = norm(l.url);
          if (cfg.crawlHosts.includes(new URL(n).hostname) && !seen.has(n) && !/\.(pdf|docx?|xlsx?|zip|png|jpe?g|gif)$/i.test(new URL(n).pathname)) {
            seen.add(n); queue.push({ url: n, depth: depth + 1 });
          }
        } catch { /* bad url */ }
      }
    }
  };
  while (queue.length && pages.length < cfg.maxPages) {
    const { url, depth } = queue.shift()!;
    process.stdout.write(`[${pages.length + 1}] ${url} ... `);
    const { record, links } = await capturePage(context, url, depth);
    console.log(record.error ? `ERROR ${record.error}` : record.status);
    pages.push(record);
    ingestLinks(record, links, depth, true);
  }
  if (queue.length) console.log(`Page cap (${cfg.maxPages}) reached; ${queue.length} URLs not crawled.`);

  // ---- wizard flows ----
  if (!args['no-flows'] && flows[siteName]) {
    for (const variant of flows[siteName]()) {
      for (const st of await captureFlowVariant(browser, variant)) {
        pages.push(st.record);
        ingestLinks(st.record, st.links, 0, false);
      }
    }
  }

  // ---- link validation (own + bcbsa only; other third parties are recorded, not requested) ----
  const targets = new Map<string, { deep: boolean }>();
  for (const l of allLinks) {
    if (l.class === 'own' || l.class === 'bcbsa') {
      const t = stripHash(l.target);
      if (!targets.has(t)) targets.set(t, { deep: l.class === 'bcbsa' });
    }
  }
  console.log(`Checking ${targets.size} unique link targets...`);
  const checked = new Map<string, any>();
  await pool([...targets.entries()], 6, async ([url, { deep }]) => { checked.set(url, await checkUrl(context, url, deep)); });

  const linkRows = allLinks.map(l => {
    const c = checked.get(stripHash(l.target));
    let result = 'not-checked';
    if (l.class === 'mailto') result = /^mailto:[^@\s]+@[^@\s]+\.[^@\s]+/.test(l.target) ? 'ok' : 'broken';
    else if (l.class === 'tel') result = /^tel:\+?[\d\-\s().]{7,}$/.test(l.target) ? 'ok' : 'broken';
    else if (l.anchorMissing) result = 'broken';
    else if (c) result = c.result;
    else if (l.class === 'external') result = 'external-not-checked';
    return { ...l, anchorMissing: undefined, result, status: c?.status ?? '', finalUrl: c?.finalUrl ?? '', redirects: c?.redirects ?? '',
      ms: c?.ms ?? '', error: c?.error ?? (l.anchorMissing ? 'anchor target not found' : '') };
  });
  const bcbsaLinks = [...checked.values()].filter(c => classify(c.url) === 'bcbsa');
  const brokenByTarget = new Map<string, any>();
  for (const r of linkRows.filter(r => ['broken', 'error', 'blocked'].includes(r.result))) {
    const e = brokenByTarget.get(r.target) ?? { target: r.target, result: r.result, status: r.status, error: r.error, count: 0, sources: new Set<string>() };
    e.count++; e.sources.add(r.sourcePage); brokenByTarget.set(r.target, e);
  }
  const brokenRows = [...brokenByTarget.values()].map(e => ({ ...e, sources: [...e.sources].join(' | ') }));

  // ---- infra ----
  const home = pages.find(p => !p.error);
  const infra = await infraChecks(home?.headers ?? {});
  await browser.close();

  // ---- write ----
  writeJson('sitemap.json', { baseUrl: cfg.baseUrl, crawledAt: started.toISOString(), pages: pages.map(p => ({ kind: p.kind, variant: p.variant, step: p.step, url: p.url, finalUrl: p.finalUrl, depth: p.depth, status: p.status })), uncrawled: queue.map(q => q.url) });
  writeJson('pages.json', pages);
  writeJson('bcbsa-handoffs.json', bcbsaLinks);
  writeJson('infra.json', infra);
  writeCsv('pages.csv', pages.map(p => ({ kind: p.kind, variant: p.variant ?? '', step: p.step ?? '', url: p.url, finalUrl: p.finalUrl, depth: p.depth, status: p.status, title: p.title, redirects: p.redirectChain.length,
    consoleErrors: p.consoleErrors?.length ?? 0, failedRequests: p.failedRequests?.length ?? 0, apiCalls: p.apiCalls?.length ?? 0, ttfbMs: p.timing?.ttfbMs ?? '', loadMs: p.timing?.loadMs ?? '', error: p.error ?? '' })));
  writeCsv('links.csv', linkRows);
  writeCsv('broken-links.csv', brokenRows);
  const summary = {
    site: siteName, label, baseUrl: cfg.baseUrl, startedAt: started.toISOString(), finishedAt: new Date().toISOString(),
    pages: pages.filter(p => p.kind === 'page').length, flowStates: pages.filter(p => p.kind === 'flow-state').length,
    pagesWithErrors: pages.filter(p => p.error || (p.status ?? 0) >= 400).length,
    links: linkRows.length, uniqueCheckedTargets: targets.size, brokenTargets: brokenRows.length,
    hardcodedHostLinks: linkRows.filter(r => r.flags.includes('hardcoded-host')).length,
    mixedContentLinks: linkRows.filter(r => r.flags.includes('mixed-content')).length,
    bcbsaTargets: bcbsaLinks.length,
  };
  writeJson('meta.json', summary);
  console.log('\nSnapshot written to', path.relative(process.cwd(), outDir));
  console.log(summary);
})().catch(e => { console.error(e); process.exit(1); });
