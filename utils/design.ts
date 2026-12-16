import { expect, test, type Locator, type Page } from "@playwright/test";
import { click, typeText } from "../pageobjects/base.page"

export type DesignText = string | { figma?: string; pageproof?: string };

const sourceNames = { figma: 'Figma', pageproof: 'PageProof' } as const;
type Source = keyof typeof sourceNames;

const designSource = (process.env.DESIGN_SOURCE ?? 'both').toLowerCase() as Source | 'both';

function designOptions(item: DesignText): { source?: Source; text: string }[] {
    if (typeof item === 'string') return [{ text: item }];
    return (Object.keys(sourceNames) as Source[])
        .filter(s => item[s] !== undefined && (designSource === 'both' || designSource === s))
        .map(s => ({ source: s, text: item[s]! }));
}

function describeDesign(item: DesignText): string {
    if (typeof item === 'string') return item;
    return designOptions(item).map(o => `${sourceNames[o.source!]}: "${o.text}"`).join(' | ');
}

function missingDesign(items: DesignText[], matches: (expected: string) => boolean, area: string): DesignText[] {
    const missing: DesignText[] = [];
    for (const item of items) {
        const options = designOptions(item);
        if (!options.length) continue;
        const hit = options.find(o => matches(o.text));
        if (!hit) missing.push(item);
        else if (typeof item !== 'string' && Object.keys(item).length > 1) {
            test.info().annotations.push({ type: 'design-source', description: `${area}: matches ${sourceNames[hit.source!]} - "${hit.text}"` });
        }
    }
    return missing;
}

export function normalize(text: string): string {
    return text
        .replace(/[‘’ʼ]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/[–—]/g, '-')
        .replace(/[®℠™]|\bSM\b/g, '')
        .replace(/ /g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

async function visibleText(scope: Page | Locator): Promise<string> {
    const root = 'locator' in scope && 'goto' in scope ? (scope as Page).locator('body') : (scope as Locator);
    return normalize(await root.innerText());
}

export async function expectDesignText(scope: Page | Locator, area: string, expected: DesignText[]) {
    const text = await visibleText(scope);
    const missing = missingDesign(expected, e => text.includes(normalize(e)), area).map(describeDesign);
    expect.soft(missing, `${area}: design text not found on the page`).toEqual([]);
}

export async function expectNoDesignText(scope: Page | Locator, area: string, unexpected: string[]) {
    const text = await visibleText(scope);
    const present = unexpected.filter(e => text.includes(normalize(e)));
    expect.soft(present, `${area}: text the design does not include was found`).toEqual([]);
}

export async function expectDesignTable(page: Page, area: string, rows: Record<string, DesignText[]>) {
    const problems: string[] = [];
    for (const [label, cells] of Object.entries(rows)) {
        const row = page.getByRole('row').filter({ hasText: label }).first();
        if (!(await row.isVisible())) { problems.push(`row missing: "${label}"`); continue; }
        const text = normalize(await row.innerText());
        for (const cell of missingDesign(cells, c => text.includes(normalize(c).replace(/\.$/, '')), `${area} "${label}"`)) {
            problems.push(`"${label}" row missing: ${typeof cell === 'string' ? `"${cell}"` : describeDesign(cell)}`);
        }
    }
    expect.soft(problems, `${area}: table does not match the design`).toEqual([]);
}

export async function resetSession(page: Page) {
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await page.context().clearCookies();
}

export function saveResultsControl(page: Page, name: 'Download' | 'Print'): Locator {
    return page.getByRole('link', { name, exact: true }).or(page.getByRole('button', { name, exact: true })).first();
}

export function emailModal(page: Page): Locator {
    return page.getByRole('dialog').filter({ hasText: 'Email your results to yourself' });
}

export async function downloadResultsPdf(page: Page): Promise<Buffer> {
    const download = page.waitForEvent('download', { timeout: 20_000 });
    download.catch(() => {});
    await expect(saveResultsControl(page, 'Download'), 'Design: "Save your results: Download" control').toBeVisible();
    await click(saveResultsControl(page, 'Download'));

    const modal = emailModal(page);
    if (await modal.isVisible({ timeout: 2_000 }).catch(() => false)) {
        await typeText(modal.getByLabel(/First Name/), 'Test');
        await typeText(modal.getByLabel(/Last Name/), 'Automation');
        await typeText(modal.getByLabel(/Email Address/), 'askblue.automation@example.com');
        await click(modal.getByRole('button', { name: 'Submit' }));
    }

    const file = await download;
    expect(file.suggestedFilename(), 'Downloaded results should be a PDF').toMatch(/\.pdf$/i);
    const fs = await import('fs/promises');
    const buffer = await fs.readFile(await file.path());
    expect(buffer.subarray(0, 5).toString(), 'File content should be a PDF').toBe('%PDF-');
    return buffer;
}

export async function readPdf(buffer: Buffer): Promise<{ text: string; pages: number }> {
    const { default: pdfParse } = await import('pdf-parse/lib/pdf-parse.js' as string);
    const parsed = await pdfParse(buffer);
    return { text: normalize(parsed.text), pages: parsed.numpages };
}

export async function pdfText(buffer: Buffer): Promise<string> {
    return (await readPdf(buffer)).text;
}

const squash = (text: string) => normalize(text).replace(/\s+/g, '');

export function expectPdfText(text: string, area: string, expected: DesignText[]) {
    const pdf = squash(text);
    const missing = missingDesign(expected, e => pdf.includes(squash(e)), area).map(describeDesign);
    expect.soft(missing, `${area}: design text not found in the PDF`).toEqual([]);
}

export function expectNoPdfText(text: string, area: string, unexpected: string[]) {
    const pdf = squash(text);
    const present = unexpected.filter(e => pdf.includes(squash(e)));
    expect.soft(present, `${area}: text the design does not include was found in the PDF`).toEqual([]);
}

export function expectNoPdfCodes(text: string, area: string, codes: string[]) {
    const present = codes.filter(c => new RegExp(`(?<![0-9])${c}(?![0-9])`).test(text));
    expect.soft(present, `${area}: codes that don't belong in this PDF were found`).toEqual([]);
}

export function expectPdfTable(text: string, area: string, rows: Record<string, DesignText[]>, after?: string) {
    const pdf = squash(text);
    const labels = Object.keys(rows);
    let from = after ? Math.max(pdf.indexOf(squash(after)), 0) : 0;
    const starts = labels.map(label => {
        const at = pdf.indexOf(squash(label), from);
        if (at >= 0) from = at + squash(label).length;
        return at;
    });
    const problems: string[] = [];
    labels.forEach((label, i) => {
        if (starts[i] < 0) { problems.push(`row missing: "${label}"`); return; }
        const next = starts.filter(s => s > starts[i]).sort((a, b) => a - b)[0] ?? pdf.length;
        const row = pdf.slice(starts[i] + squash(label).length, next);
        for (const cell of missingDesign(rows[label], c => row.includes(squash(c).replace(/\.$/, '')), `${area} "${label}"`)) {
            problems.push(`"${label}" row missing: ${typeof cell === 'string' ? `"${cell}"` : describeDesign(cell)}`);
        }
    });
    expect.soft(problems, `${area}: table does not match the design`).toEqual([]);
}

export function expectPdfOrder(text: string, area: string, markers: string[]) {
    const pdf = squash(text);
    const found = markers.map(m => ({ m, at: pdf.indexOf(squash(m)) })).filter(x => x.at >= 0);
    const outOfOrder = found.filter((x, i) => i > 0 && x.at < found[i - 1].at).map(x => `"${x.m}" comes before "${found[found.indexOf(x) - 1].m}"`);
    expect.soft(outOfOrder, `${area}: sections are not in the design order`).toEqual([]);
}

export function pdfBestMatches(text: string, names: string[]): string[] {
    const pdf = squash(text);
    const badge = squash('Best Match');
    const out: string[] = [];
    for (let at = pdf.indexOf(badge); at >= 0; at = pdf.indexOf(badge, at + 1)) {
        const after = pdf.slice(at + badge.length);
        out.push(names.find(n => after.startsWith(squash(n))) ?? `(not followed by a plan name: "${after.slice(0, 30)}")`);
    }
    return out;
}

export async function stubPrint(page: Page) {
    await page.evaluate(() => { (window as any).__printCalls = 0; window.print = () => { (window as any).__printCalls++; }; });
}

export async function printCalls(page: Page): Promise<number> {
    return page.evaluate(() => (window as any).__printCalls ?? 0);
}

export type PdfDesign = {
    pages: number;
    plans: Record<string, { name: string; about: DesignText[] }>;
    sections: Record<string, DesignText[]>;
    seasons: Record<'open' | 'closed', DesignText[]>;
    notInSeason: Record<'open' | 'closed', string[]>;
    table: { after: string; rows: Record<string, DesignText[]> };
    order: string[];
};

export function expectPdfMatchesFrame(text: string, pages: number, design: PdfDesign, frame: { plan: string; season: 'open' | 'closed' }, premium?: string) {
    const plan = design.plans[frame.plan];
    const names = Object.values(design.plans).map(p => p.name);

    expect.soft(pages, 'Page count should match the design frame').toBe(design.pages);
    expectPdfText(text, 'Recommended plan', [plan.name, `${plan.name} Overview`, ...plan.about, ...(premium ? [premium] : [])]);
    for (const [area, items] of Object.entries(design.sections)) expectPdfText(text, area, items);
    expectPdfText(text, `Enrollment (${frame.season} season)`, design.seasons[frame.season]);
    expectNoPdfText(text, `Enrollment (${frame.season} season)`, design.notInSeason[frame.season]);
    expectPdfTable(text, 'Plan options table', design.table.rows, design.table.after);
    expect.soft(pdfBestMatches(text, names), `"Best Match" should only mark ${plan.name}`).toEqual(pdfBestMatches(text, names).map(() => plan.name));
    expectPdfOrder(text, 'Page order', [design.order[0], `${plan.name} Overview`, ...design.order.slice(1)]);
}

export async function summaryPremium(page: Page): Promise<string | undefined> {
    return normalize(await page.locator('body').innerText()).match(/Your 20\d\d Premium:? (\$[\d,]+\.\d{2})/)?.[1];
}
