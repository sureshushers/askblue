import { test as base, expect, request, type APIRequestContext, type Page } from "@playwright/test";
import fs from "fs";
import path from "path";
import { highlightMismatch } from "./highlight";
import { currentEnv, resolveBaseUrl } from "./environments";
import { SITES, collectInventory, settle, diffInventory, inventoryFile, knownFailuresIn, readInventory, siteHosts, siteOfUrl, writeInventory, type Inventory } from "./inventory";

/** Screenshot options shared by every baseline capture/compare. */
export const SHOT = { fullPage: true, animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.01 } as const;

/** The Summary shows its heading before the premium has loaded; wait until the "Getting your rates" spinner is gone. */
export async function waitForRates(page: Page) {
    await expect(page.getByText(/getting your rates/i).filter({ visible: true }), 'Rates should finish loading').toHaveCount(0, { timeout: 30000 });
}

/** Full-page screenshot compared to (or, with --update-snapshots, written as) baselines/<project>/<name>.png. */
export async function shoot(page: Page, name: string, extra: { mask?: ReturnType<Page['locator']>[] } = {}) {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState('networkidle').catch(() => {});
    await settle(page); // the SPA re-renders (and retitles) a beat after navigation
    await waitForRates(page);
    try {
        await expect(page, `Screenshot ${name}.png should match the baseline`).toHaveScreenshot(`${name}.png`, { ...SHOT, ...extra });
    } finally {
        // A failure to attach must not replace the comparison's own error.
        await attachSideBySide(page, name, extra).catch(e => test.info().annotations.push({ type: 'warning', description: `${name}: no side-by-side images: ${String(e).split('\n')[0]}` }));
    }
}

/**
 * Compare runs only: puts the saved baseline and the current page in the HTML report, for passing pages too. The report
 * pairs attachments named *-expected / *-actual into one viewer with a "Side by side" tab. The "-side-by-side" part keeps
 * them apart from the images Playwright attaches itself when a screenshot fails.
 */
async function attachSideBySide(page: Page, name: string, extra: { mask?: ReturnType<Page['locator']>[] }) {
    const info = test.info();
    if (info.config.updateSnapshots === 'all' || info.config.updateSnapshots === 'changed') return; // capture: nothing to compare yet
    const expected = info.snapshotPath(`${name}.png`, { kind: 'screenshot' });
    if (!fs.existsSync(expected)) return; // the screenshot assertion already reports a missing baseline
    const actual = info.outputPath(`${name}-current.png`);
    await page.screenshot({ path: actual, fullPage: SHOT.fullPage, animations: SHOT.animations, caret: SHOT.caret, ...extra });
    // Where they differ, attach copies with the areas boxed in red. The saved baseline file itself is never changed.
    const images = { expected, actual };
    const blank = await page.context().newPage();
    try {
        const marked = await highlightMismatch(blank, fs.readFileSync(expected), fs.readFileSync(actual));
        if (marked.boxes.length) {
            images.expected = info.outputPath(`${name}-marked-expected.png`);
            images.actual = info.outputPath(`${name}-marked-actual.png`);
            fs.writeFileSync(images.expected, marked.expected);
            fs.writeFileSync(images.actual, marked.actual);
            info.annotations.push({ type: 'mismatch', description: `${name}: ${marked.boxes.length} area(s) differ, boxed in red` });
        }
    } finally {
        await blank.close();
    }
    await info.attach(`${name}-side-by-side-expected.png`, { path: images.expected, contentType: 'image/png' });
    await info.attach(`${name}-side-by-side-actual.png`, { path: images.actual, contentType: 'image/png' });
}

// ---- request watcher: every host the page talks to, own-origin failures, uncaught exceptions ----
interface Watch { hosts: Set<string>; failed: string[]; pageErrors: string[] }
const watchers = new WeakMap<Page, Watch>();

/** Test with a page that records its requests. Use instead of @playwright/test's `test` in baseline specs. */
export const test = base.extend({
    page: async ({ page }, use) => {
        const w: Watch = { hosts: new Set(), failed: [], pageErrors: [] };
        watchers.set(page, w);
        page.on('request', r => { try { w.hosts.add(new URL(r.url()).host); } catch { /* data: urls etc. */ } });
        page.on('response', r => { if (r.status() >= 400 && siteOfUrl(r.url())) w.failed.push(`${r.status()} ${r.request().resourceType()} ${new URL(r.url()).pathname}`); });
        page.on('requestfailed', r => { if (siteOfUrl(r.url()) && !/ERR_ABORTED/.test(r.failure()?.errorText ?? '')) w.failed.push(`FAILED ${r.resourceType()} ${new URL(r.url()).pathname} (${r.failure()?.errorText})`); });
        page.on('pageerror', e => w.pageErrors.push(String(e).slice(0, 200)));
        await use(page);
    },
});
export { expect };

// ---- link status checks (cached per worker so repeated pages don't re-request the same URL) ----
const allowlist: { statusIgnoredHosts: string[] } = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'baseline', 'link-allowlist.json'), 'utf8'));
const statusCache = new Map<string, Promise<string | undefined>>();
const ignoredHost = (h: string) => allowlist.statusIgnoredHosts.some(x => h === x || h.endsWith('.' + x));

/** undefined = OK, otherwise a description of the problem. GET (HEAD is often refused), up to 5 redirects. */
let linkClient: Promise<APIRequestContext> | undefined;
function checkStatus(url: string): Promise<string | undefined> {
    // One standalone client per worker: a test's own `page.request` is disposed when that test ends, which would break cached results.
    linkClient ??= request.newContext({ ignoreHTTPSErrors: true, userAgent: 'Mozilla/5.0 (AskBlue baseline link check)' });
    if (!statusCache.has(url)) statusCache.set(url, (async () => {
        try { const r = await (await linkClient!).get(url, { timeout: 20000, maxRedirects: 5 }); return r.status() >= 400 ? `HTTP ${r.status()}` : undefined; }
        catch (e) { return `unreachable (${String(e).split('\n')[0].slice(0, 60)})`; }
    })());
    return statusCache.get(url)!;
}

/**
 * Header/footer/images/links checks for the current page, plus the inventory capture/compare.
 *  - `--update-snapshots`: writes baselines/<project>/<name>.inventory.json (capture on-prem).
 *  - otherwise: diffs against it (missing baseline = failure).
 * All assertions are soft so one run lists every problem.
 */
export async function checkPage(page: Page, name: string, opts: { links?: boolean; header?: 'hero' | 'nav' } = {}) {
    const info = test.info();
    const inv = await collectInventory(page, name);
    const env = currentEnv();
    const w = watchers.get(page);

    // Footer: present, with links, social icons and logo loaded.
    expect.soft(inv.landmarks.some(l => l.includes('contentinfo')), `${name}: footer landmark (role=contentinfo) should exist`).toBe(true);
    expect.soft(inv.links.filter(l => l.where === 'footer').length, `${name}: footer should contain links`).toBeGreaterThan(0);
    // Header: the wizard/summary pages have a step navigation; the welcome page has a hero logo instead.
    if (opts.header === 'nav') {
        expect.soft(inv.landmarks.some(l => l.includes('navigation')), `${name}: step navigation (role=navigation) should exist`).toBe(true);
        expect.soft(inv.images.filter(i => i.where === 'nav' && !i.alt.trim()).map(i => i.src), `${name}: step-navigation icons should have alt text`).toEqual([]);
    } else if (opts.header === 'hero') {
        // Medical's hero has a logo image, Dental/Vision's has only a headline and photo; the inventory diff covers the specifics.
        expect.soft(inv.h1, `${name}: hero headline (h1) should be present`).not.toBe('');
        expect.soft(inv.images.some(i => i.where === 'body' && i.loaded), `${name}: hero image should be present and loaded`).toBe(true);
    }

    // Images: all loaded; every <img> has an alt attribute (empty alt is allowed for decorative images).
    expect.soft(inv.images.filter(i => !i.loaded).map(i => `${i.where}:${i.src}`), `${name}: images that failed to load`).toEqual([]);
    expect.soft(inv.images.filter(i => !i.hasAlt).map(i => `${i.where}:${i.src}`), `${name}: images without an alt attribute`).toEqual([]);

    // Links: new-tab links without rel are only a warning (browsers imply noopener); bad skip-link href is reported.
    const noRel = inv.links.filter(l => l.target === '_blank' && !l.hasRel).length;
    if (noRel) info.annotations.push({ type: 'warning', description: `${name}: ${noRel} target=_blank link(s) have no rel attribute` });
    inv.links.filter(l => l.kind === 'anchor' && /[\[\]"]/.test(l.href)).forEach(l => info.annotations.push({ type: 'defect-candidate', description: `${name}: "${l.name}" has a malformed href: ${l.href}` }));

    // Cross-app links must go to the AWS URL of that tool; on-prem capture only records them.
    const cross = inv.links.filter(l => l.kind === 'crossapp');
    if (env === 'aws') {
        const bad = cross.flatMap(l => {
            const site = /^\{\{(\w+)\}\}/.exec(l.href)?.[1] as typeof SITES[number] | undefined;
            const expected = site ? new URL(resolveBaseUrl(site)).host : '';
            return site && l.host !== expected ? [`"${l.name}" goes to ${l.host}, expected the ${site} AWS host ${expected}`] : [];
        });
        expect.soft(bad, `${name}: cross-app links must point at the AWS URLs`).toEqual([]);
    }

    if (opts.links) {
        const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => (a as HTMLAnchorElement).href));
        const toCheck = [...new Set(hrefs.filter(h => /^https?:/.test(h)).map(h => h.split('#')[0]))].filter(h => { try { return !ignoredHost(new URL(h).host.replace(/^www\./, '')); } catch { return false; } });
        const results = (await Promise.all(toCheck.map(async u => { const p = await checkStatus(u); return p ? `${p}  ${u.split('?')[0]}` : ''; }))).filter(Boolean);
        // 429 / 999 mean the host is rate-limiting or refusing automated checks: the link can't be verified right now, which is not the same as broken.
        const unverifiable = results.filter(r => /^HTTP (429|999)\b/.test(r));
        unverifiable.forEach(r => info.annotations.push({ type: 'warning', description: `${name}: could not verify (rate limited): ${r}` }));
        expect.soft(results.filter(r => !unverifiable.includes(r)), `${name}: links that failed (${toCheck.length} checked)`).toEqual([]);
        for (const l of inv.links.filter(l => l.kind === 'tel' || l.kind === 'mailto')) expect.soft(l.href.length, `${name}: ${l.kind} link "${l.name}" should have a value`).toBeGreaterThan(5);
    }

    if (w) {
        // Known failures are recorded in the inventory; they are reported as defect candidates and only NEW ones fail a compare run.
        inv.requestFailures = [...new Set(w.failed)].sort();
        inv.pageErrors = [...new Set(w.pageErrors)].sort();
        [...inv.requestFailures, ...inv.pageErrors].forEach(d => info.annotations.push({ type: 'defect-candidate', description: `${name}: ${d}` }));
        // On AWS, nothing may still be requested from an on-prem host.
        if (env === 'aws') {
            // A host that is also an AWS host (e.g. both environments sit behind the same name) cannot be a leak.
            const awsHosts = new Set(SITES.map(s => siteHosts()[s].aws).filter((h): h is string => !!h));
            const onprem = SITES.map(s => siteHosts()[s].onprem).filter((h): h is string => !!h && !awsHosts.has(h));
            expect.soft([...w.hosts].filter(h => onprem.includes(h)), `${name}: requests still going to on-prem hosts`).toEqual([]);
        }
    }

    // Inventory: capture or compare.
    const file = inventoryFile(info.config.rootDir, info.project.name, name);
    // --update-snapshots sets 'changed' (or 'all'); a plain run is 'missing'.
    if (info.config.updateSnapshots === 'all' || info.config.updateSnapshots === 'changed') { writeInventory(file, inv); return inv; }
    const base: Inventory | undefined = readInventory(file);
    expect.soft(base, `${name}: baseline inventory missing (${path.relative(info.config.rootDir, file)}); capture it with --update-snapshots`).toBeTruthy();
    if (base) expect.soft(diffInventory(base, inv, knownFailuresIn(path.dirname(file))), `${name}: differences from the baseline inventory`).toEqual([]);
    return inv;
}
