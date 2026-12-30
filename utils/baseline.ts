import { test as base, expect, request, type APIRequestContext, type Page, type Locator } from "@playwright/test";
import fs from "fs";
import path from "path";
import { highlightMismatch } from "./highlight";
import { ProgressBarSection } from "../pageobjects/shared/progressbar.section";
import { currentEnv, resolveBaseUrl } from "./environments";
import { SITES, DEFAULT_HOSTS, collectInventory, settle, diffInventory, inventoryFile, knownFailuresIn, readInventory, siteHosts, siteOfUrl, writeInventory, type Inventory } from "./inventory";

export const SHOT = { fullPage: true, animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.01 } as const;

export async function waitForRates(page: Page) {
    await expect(page.getByText(/getting your rates/i).filter({ visible: true }), 'Rates should finish loading').toHaveCount(0, { timeout: 30000 });
}

// The site shows its Open Season view when the page address carries openSeason=1.
export async function showOpenSeason(page: Page) {
    const url = new URL(page.url());
    url.searchParams.set('openSeason', '1');
    const heading = await page.locator('h1').innerText();
    await page.goto(url.toString());
    // Fail rather than screenshot a different page if the reload loses the answers.
    await expect(page.locator('h1'), 'The same summary should show after adding openSeason=1').toHaveText(heading, { useInnerText: true });
}

export async function shoot(page: Page, name: string, extra: { mask?: ReturnType<Page['locator']>[] } = {}) {
    await test.step(`Screenshot ${name}`, () => takeShot(page, name, extra));
}

async function takeShot(page: Page, name: string, extra: { mask?: ReturnType<Page['locator']>[] }) {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState('networkidle').catch(() => {});
    await settle(page);
    await waitForRates(page);
    const info = test.info();
    if (info.config.updateSnapshots === 'all' || info.config.updateSnapshots === 'changed') return captureScreenshot(page, name, extra);
    try {
        await expect(page, `Screenshot ${name}.png should match the baseline`).toHaveScreenshot(`${name}.png`, { ...SHOT, ...extra });
    } finally {
        await attachSideBySide(page, name, extra).catch(e => test.info().annotations.push({ type: 'warning', description: `${name}: no side-by-side images: ${String(e).split('\n')[0]}` }));
    }
}

async function captureScreenshot(page: Page, name: string, extra: { mask?: ReturnType<Page['locator']>[] }) {
    const options = { fullPage: SHOT.fullPage, animations: SHOT.animations, caret: SHOT.caret, scale: 'css', ...extra } as const;
    let current = await page.screenshot(options);
    for (let attempt = 0; attempt < 4; attempt++) {
        const next = await page.screenshot(options);
        const same = Buffer.compare(current, next) === 0;
        current = next;
        if (same) break;
        await page.waitForTimeout(250);
    }
    const file = test.info().snapshotPath(`${name}.png`, { kind: 'screenshot' });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, current);
    await test.info().attach(`${name}.png`, { path: file, contentType: 'image/png' });
}

async function attachSideBySide(page: Page, name: string, extra: { mask?: ReturnType<Page['locator']>[] }) {
    const info = test.info();
    if (info.config.updateSnapshots === 'all' || info.config.updateSnapshots === 'changed') return;
    const expected = info.snapshotPath(`${name}.png`, { kind: 'screenshot' });
    if (!fs.existsSync(expected)) return;
    const actual = info.outputPath(`${name}-current.png`);
    await page.screenshot({ path: actual, fullPage: SHOT.fullPage, animations: SHOT.animations, caret: SHOT.caret, ...extra });
    const images = { expected, actual };
    let diffImage = '';
    const blank = await page.context().newPage();
    try {
        const marked = await highlightMismatch(blank, fs.readFileSync(expected), fs.readFileSync(actual));
        diffImage = info.outputPath(`${name}-diff-image.png`);
        fs.writeFileSync(diffImage, marked.diff);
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
    if (diffImage) await info.attach(`${name}-side-by-side-diff.png`, { path: diffImage, contentType: 'image/png' });
}

interface Watch { hosts: Set<string>; failed: string[]; pageErrors: string[] }
const watchers = new WeakMap<Page, Watch>();

export const test = base.extend({
    page: async ({ page }, use) => {
        const w: Watch = { hosts: new Set(), failed: [], pageErrors: [] };
        watchers.set(page, w);
        page.on('request', r => { try { w.hosts.add(new URL(r.url()).host); } catch { } });
        page.on('response', r => { if (r.status() >= 400 && siteOfUrl(r.url())) w.failed.push(`${r.status()} ${r.request().resourceType()} ${new URL(r.url()).pathname}`); });
        page.on('requestfailed', r => { if (siteOfUrl(r.url()) && !/ERR_ABORTED/.test(r.failure()?.errorText ?? '')) w.failed.push(`FAILED ${r.resourceType()} ${new URL(r.url()).pathname} (${r.failure()?.errorText})`); });
        page.on('pageerror', e => w.pageErrors.push(String(e).slice(0, 200)));
        await use(page);
    },
});
export { expect };

const allowlist: { statusIgnoredHosts: string[] } = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'baseline', 'link-allowlist.json'), 'utf8'));
const socialLinks: Record<string, Record<string, string>> = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'baseline', 'social-links.json'), 'utf8'));
const statusCache = new Map<string, Promise<string | undefined>>();
const ignoredHost = (h: string) => allowlist.statusIgnoredHosts.some(x => h === x || h.endsWith('.' + x));

let linkClient: Promise<APIRequestContext> | undefined;
function checkStatus(url: string): Promise<string | undefined> {
    linkClient ??= request.newContext({ ignoreHTTPSErrors: true, userAgent: 'Mozilla/5.0 (AskBlue baseline link check)' });
    if (!statusCache.has(url)) statusCache.set(url, (async () => {
        try { const r = await (await linkClient!).get(url, { timeout: 20000, maxRedirects: 5 }); return r.status() >= 400 ? `HTTP ${r.status()}` : undefined; }
        catch (e) { return `unreachable (${String(e).split('\n')[0].slice(0, 60)})`; }
    })());
    return statusCache.get(url)!;
}

function judge(url: string, problem: string | undefined) {
    const refusesBots = ignoredHost(new URL(url).host.replace(/^www\./, ''));
    const verdict = !problem ? 'OK'
        : /^HTTP 403\b/.test(problem) || (refusesBots && /^HTTP 400\b/.test(problem)) ? 'blocked'
        : /^HTTP (429|999)\b/.test(problem) ? 'rate limited'
        : 'FAILED';
    return { verdict, problem };
}

// Turn the phone's "Your Responses" slider until the card is the one showing.
async function showCard(page: Page, card: Locator, count: number) {
    const next = page.getByRole('link', { name: 'Next Answer Section' }).first();
    const showing = () => card.evaluate(e => e.classList.contains('slick-current'));
    for (let i = 0; i < count && !(await showing()); i++) {
        await next.click();
        await page.waitForTimeout(500); // the slide animation
    }
    await card.scrollIntoViewIfNeeded();
    await expect.soft(card, 'Each "Your Responses" card should be reachable on a phone').toBeInViewport();
}

// Returns, on a phone, whether the menu's "Recommendation" item leads back to the Summary.
async function checkSummaryActions(page: Page, name: string): Promise<boolean | undefined> {
    let menuReturns: boolean | undefined;
    const steps = new ProgressBarSection(page);
    test.info().setTimeout(test.info().timeout + (steps.phone ? 60000 : 30000));
    // On a phone only the showing card's Edit link is exposed, so go card by card.
    const editText = { hasText: /^\s*Edit/ };
    const cards = page.locator('.slick-slide:not(.slick-cloned)').filter({ has: page.locator('a', editText) });
    const edits = steps.phone ? cards.locator('a', editText) : page.getByRole('link', { name: /^Edit\b/ });
    if (steps.phone) await cards.first().waitFor({ state: 'attached' }).catch(() => {});
    const count = await edits.count();
    expect.soft(count, `${name}: Summary should have Edit links`).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
        const section = (await edits.nth(i).locator('xpath=ancestor::*[.//h3][1]//h3').first().textContent())!.trim();
        await test.step(`Edit link for "${section}" opens that step`, async () => {
            if (steps.phone) await showCard(page, cards.nth(i), count);
            await edits.nth(i).click();
            await expect.soft(steps.step(section), `${name}: "Edit" under ${section} should open the ${section} step`).toHaveClass(/active-step/);
            await steps.goTo('Recommendation');
            if (steps.phone) {
                const returned = await page.waitForURL(/\/summary/, { timeout: 4000 }).then(() => true, () => false);
                menuReturns = returned && menuReturns !== false;
                // The dead menu item still adds a "#" history entry, so Back may be needed more than once.
                for (let back = 0; back < 3 && !/\/summary/.test(page.url()); back++) {
                    // page.goBack() aborts on these in-page entries. Going Back can unload the page before evaluate returns, which is not a failure.
                    await test.step(`Press Back to return to the Summary (try ${back + 1})`, async () => {
                        await page.evaluate(() => history.back()).catch(e => {
                            if (!/context was destroyed/i.test(String(e))) throw e;
                            console.log(`${name}: the page reloaded while going Back, carrying on`);
                        });
                        await page.waitForURL(/\/summary/, { timeout: 3000 }).catch(() => {});
                    });
                }
            }
            await expect(edits, `${name}: back on the Summary`).toHaveCount(count);
            await waitForRates(page);
        });
    }
    const viewResponses = page.getByRole('link', { name: 'View or Edit Your Responses' });
    if (await viewResponses.count()) {
        await viewResponses.first().click();
        await expect.soft(page.getByRole('heading', { name: 'Your Responses' }), `${name}: "View or Edit Your Responses" should show the responses`).toBeInViewport();
    }
    if (menuReturns === false) test.info().annotations.push({ type: 'defect-candidate', description: `${name}: on a phone, "Recommendation" in the menu does not return to the Summary after an Edit` });
    return menuReturns;
}

export async function checkPage(page: Page, name: string, opts: { links?: boolean; header?: 'hero' | 'nav' } = {}) {
    return test.step(`Check page ${name}`, () => inspectPage(page, name, opts));
}

async function inspectPage(page: Page, name: string, opts: { links?: boolean; header?: 'hero' | 'nav' }) {
    const info = test.info();
    const inv = await collectInventory(page, name);
    const env = currentEnv();
    const w = watchers.get(page);

    expect.soft(inv.landmarks.some(l => l.includes('contentinfo')), `${name}: footer landmark (role=contentinfo) should exist`).toBe(true);
    expect.soft(inv.links.filter(l => l.where === 'footer').length, `${name}: footer should contain links`).toBeGreaterThan(0);
    if (opts.header === 'nav') {
        expect.soft(inv.landmarks.some(l => l.includes('navigation')), `${name}: step navigation (role=navigation) should exist`).toBe(true);
        expect.soft(inv.images.filter(i => i.where === 'nav' && !i.alt.trim()).map(i => i.src), `${name}: step-navigation icons should have alt text`).toEqual([]);
    } else if (opts.header === 'hero') {
        expect.soft(inv.h1, `${name}: hero headline (h1) should be present`).not.toBe('');
        expect.soft(inv.images.some(i => i.where === 'body' && i.loaded), `${name}: hero image should be present and loaded`).toBe(true);
    }

    const social = Object.fromEntries(inv.links.filter(l => l.where === 'footer' && / icon$/.test(l.name)).map(l => [l.name, l.href]));
    expect.soft(social, `${name}: footer social links should match baseline/social-links.json`).toEqual(socialLinks[info.project.name.replace(/^baseline-|-phone$/g, '')]);

    expect.soft(inv.images.filter(i => !i.loaded).map(i => `${i.where}:${i.src}`), `${name}: images that failed to load`).toEqual([]);
    expect.soft(inv.images.filter(i => !i.hasAlt).map(i => `${i.where}:${i.src}`), `${name}: images without an alt attribute`).toEqual([]);

    const noRel = inv.links.filter(l => l.target === '_blank' && !l.hasRel).length;
    if (noRel) info.annotations.push({ type: 'warning', description: `${name}: ${noRel} target=_blank link(s) have no rel attribute` });
    inv.links.filter(l => l.kind === 'anchor' && /[\[\]"]/.test(l.href)).forEach(l => info.annotations.push({ type: 'defect-candidate', description: `${name}: "${l.name}" has a malformed href: ${l.href}` }));

    const cross = inv.links.filter(l => l.kind === 'crossapp');
    if (env === 'aws') {
        const bad = cross.flatMap(l => {
            const site = /^\{\{(\w+)\}\}/.exec(l.href)?.[1] as typeof SITES[number] | undefined;
            if (!site) return [];
            // The "Find a ... Plan" buttons lead to the public Production site, on staging too.
            const toProduction = /^Find an? (Medical|Dental|Vision) Plan/i.test(l.name);
            const expected = toProduction ? DEFAULT_HOSTS[site] : new URL(resolveBaseUrl(site)).host;
            return l.host !== expected ? [`"${l.name}" goes to ${l.host}, expected the ${site} ${toProduction ? 'Production' : 'AWS'} host ${expected}`] : [];
        });
        expect.soft(bad, `${name}: cross-app links must point at the AWS URLs`).toEqual([]);
    }

    if (opts.links) {
        const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => (a as HTMLAnchorElement).href));
        const toCheck = [...new Set(hrefs.filter(h => /^https?:/.test(h)).map(h => h.split('#')[0]))];
        const results = await Promise.all(toCheck.map(async url => ({ url, ...judge(url, await checkStatus(url)) })));
        for (const r of results.filter(r => r.verdict === 'blocked' || r.verdict === 'rate limited'))
            info.annotations.push({ type: 'warning', description: `${name}: link ${r.verdict} (${r.problem}), passed without confirming it opens: ${r.url.split('?')[0]}` });
        expect.soft(results.filter(r => r.verdict === 'FAILED').map(r => `${r.problem}  ${r.url.split('?')[0]}`), `${name}: links that failed (${toCheck.length} checked)`).toEqual([]);
        await info.attach(`${name}-links.txt`, { contentType: 'text/plain', body: results.map(r => `${r.verdict.padEnd(13)} ${(r.problem ?? '').padEnd(10)} ${r.url.split('?')[0]}`).join('\n') });
        for (const l of inv.links.filter(l => l.kind === 'tel' || l.kind === 'mailto')) expect.soft(l.href.length, `${name}: ${l.kind} link "${l.name}" should have a value`).toBeGreaterThan(5);
    }

    if (w) {
        inv.requestFailures = [...new Set(w.failed)].sort();
        inv.pageErrors = [...new Set(w.pageErrors)].sort();
        [...inv.requestFailures, ...inv.pageErrors].forEach(d => info.annotations.push({ type: 'defect-candidate', description: `${name}: ${d}` }));
        if (env === 'aws') {
            const awsHosts = new Set(SITES.map(s => siteHosts()[s].aws).filter((h): h is string => !!h));
            const onprem = SITES.map(s => siteHosts()[s].onprem).filter((h): h is string => !!h && !awsHosts.has(h));
            expect.soft([...w.hosts].filter(h => onprem.includes(h)), `${name}: requests still going to on-prem hosts`).toEqual([]);
        }
    }

    const file = inventoryFile(path.dirname(info.snapshotPath(`${name}.png`, { kind: 'screenshot' })), name);
    const summaryActions = async () => (opts.links && name.startsWith('summary-') ? checkSummaryActions(page, name) : undefined);
    if (info.config.updateSnapshots === 'all' || info.config.updateSnapshots === 'changed') {
        const menuReturns = await summaryActions();
        writeInventory(file, { ...inv, menuReturns });
        return inv;
    }
    const base: Inventory | undefined = readInventory(file);
    expect.soft(base, `${name}: baseline inventory missing (${path.relative(info.config.rootDir, file)}); capture it with --update-snapshots`).toBeTruthy();
    if (base) expect.soft(diffInventory(base, inv, knownFailuresIn(path.dirname(file))), `${name}: differences from the baseline inventory`).toEqual([]);
    const menuReturns = await summaryActions();
    if (base?.menuReturns) expect.soft(menuReturns, `${name}: the phone menu returned to the Summary when the baseline was captured`).toBe(true);
    return inv;
}
