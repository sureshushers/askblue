import { expect, test, type Locator, type Page } from "@playwright/test";
import { click, typeText } from "../pageobjects/base.page"

/**
 * Helpers for the 2027 Figma design checks (tests/<site>/design2027.spec.ts).
 *
 * The design is the source of truth: every check lists ALL design strings the
 * live page is missing in one failure, so a single run gives a complete defect
 * list instead of stopping at the first mismatch.
 */

/**
 * Expected design text. A plain string is the same in every design source; an object
 * holds each source's wording where Figma and PageProof differ (or only one has it).
 */
export type DesignText = string | { figma?: string; pageproof?: string };

const sourceNames = { figma: 'Figma', pageproof: 'PageProof' } as const;
type Source = keyof typeof sourceNames;

/**
 * DESIGN_SOURCE=figma|pageproof checks against one source only. By default (both), text
 * that differs between the sources passes if it matches either; the match is recorded as
 * a "design-source" annotation.
 */
const designSource = (process.env.DESIGN_SOURCE ?? 'both').toLowerCase() as Source | 'both';

/** The wordings to accept for an item under the current DESIGN_SOURCE ([] = not in that source). */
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

/**
 * The items `matches` can't find. For items where the sources differ, records which
 * source's wording was found.
 */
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

/** Smooths over typography the design and the DOM render differently. */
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

/** Soft-asserts every string appears in the scope's visible text; reports all misses at once. */
export async function expectDesignText(scope: Page | Locator, area: string, expected: DesignText[]) {
    const text = await visibleText(scope);
    const missing = missingDesign(expected, e => text.includes(normalize(e)), area).map(describeDesign);
    expect.soft(missing, `${area}: design text not found on the page`).toEqual([]);
}

/** Soft-asserts none of the strings appear (e.g. a section the design leaves out). */
export async function expectNoDesignText(scope: Page | Locator, area: string, unexpected: string[]) {
    const text = await visibleText(scope);
    const present = unexpected.filter(e => text.includes(normalize(e)));
    expect.soft(present, `${area}: text the design does not include was found`).toEqual([]);
}

/**
 * Checks a comparison table row by row: the row is found by its label and each
 * expected cell value must appear in that row. Rows that can't be found are reported too.
 */
export async function expectDesignTable(page: Page, area: string, rows: Record<string, DesignText[]>) {
    const problems: string[] = [];
    for (const [label, cells] of Object.entries(rows)) {
        const row = page.getByRole('row').filter({ hasText: label }).first();
        if (!(await row.isVisible())) { problems.push(`row missing: "${label}"`); continue; }
        const text = normalize(await row.innerText());
        // Tables compare data, not punctuation: drop the trailing full stop so "You pay nothing."
        // matches "You pay nothing" and "over $150." matches a footnoted "over $1501".
        for (const cell of missingDesign(cells, c => text.includes(normalize(c).replace(/\.$/, '')), `${area} "${label}"`)) {
            problems.push(`"${label}" row missing: ${typeof cell === 'string' ? `"${cell}"` : describeDesign(cell)}`);
        }
    }
    expect.soft(problems, `${area}: table does not match the design`).toEqual([]);
}

/** Wipes the saved answers the sites resume from, so a test can start a fresh flow. */
export async function resetSession(page: Page) {
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await page.context().clearCookies();
}

/** The design's "Save your results:" Download and Print controls. */
export function saveResultsControl(page: Page, name: 'Download' | 'Print'): Locator {
    return page.getByRole('link', { name, exact: true }).or(page.getByRole('button', { name, exact: true })).first();
}

/** The design's "Email your results to yourself" modal. */
export function emailModal(page: Page): Locator {
    return page.getByRole('dialog').filter({ hasText: 'Email your results to yourself' });
}

/**
 * Clicks the design's Download control and returns the downloaded PDF. If the
 * email modal opens first, it is filled in and submitted. Fails the test if the
 * control is missing or nothing is downloaded.
 */
export async function downloadResultsPdf(page: Page): Promise<Buffer> {
    const download = page.waitForEvent('download', { timeout: 20_000 });
    download.catch(() => {}); // reported below via `await download`; avoids an unhandled rejection if we fail earlier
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

/** Plain text and page count of a PDF; text normalized the same way as page text. */
export async function readPdf(buffer: Buffer): Promise<{ text: string; pages: number }> {
    // Import the library entry directly: pdf-parse's index runs a debug self-test when loaded as a script.
    const { default: pdfParse } = await import('pdf-parse/lib/pdf-parse.js' as string);
    const parsed = await pdfParse(buffer);
    return { text: normalize(parsed.text), pages: parsed.numpages };
}

/** Plain text of a PDF, normalized the same way as page text. */
export async function pdfText(buffer: Buffer): Promise<string> {
    return (await readPdf(buffer)).text;
}

/**
 * PDF text layers add or drop spaces at line breaks ("Enrollment Code133"), so PDF
 * checks compare with all whitespace removed.
 */
const squash = (text: string) => normalize(text).replace(/\s+/g, '');

/** Soft-asserts every string appears in the PDF text. */
export function expectPdfText(text: string, area: string, expected: DesignText[]) {
    const pdf = squash(text);
    const missing = missingDesign(expected, e => pdf.includes(squash(e)), area).map(describeDesign);
    expect.soft(missing, `${area}: design text not found in the PDF`).toEqual([]);
}

/** Soft-asserts none of the strings appear in the PDF text. */
export function expectNoPdfText(text: string, area: string, unexpected: string[]) {
    const pdf = squash(text);
    const present = unexpected.filter(e => pdf.includes(squash(e)));
    expect.soft(present, `${area}: text the design does not include was found in the PDF`).toEqual([]);
}

/** Soft-asserts none of the codes appear as a standalone value (not part of a longer number). */
export function expectNoPdfCodes(text: string, area: string, codes: string[]) {
    const present = codes.filter(c => new RegExp(`(?<![0-9])${c}(?![0-9])`).test(text));
    expect.soft(present, `${area}: codes that don't belong in this PDF were found`).toEqual([]);
}

/**
 * Checks a table in the PDF row by row: rows are looked up in order after the table's
 * heading (`after`), each row's text runs from its label to the next row's label, and
 * every expected cell must appear in that stretch.
 */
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

/** Soft-asserts the markers appear in the PDF in the given (design) order. */
export function expectPdfOrder(text: string, area: string, markers: string[]) {
    const pdf = squash(text);
    const found = markers.map(m => ({ m, at: pdf.indexOf(squash(m)) })).filter(x => x.at >= 0);
    const outOfOrder = found.filter((x, i) => i > 0 && x.at < found[i - 1].at).map(x => `"${x.m}" comes before "${found[found.indexOf(x) - 1].m}"`);
    expect.soft(outOfOrder, `${area}: sections are not in the design order`).toEqual([]);
}

/** What follows each "Best Match" badge in the PDF, matched against the plan names. */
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

/** Replaces window.print with a counter so a print request can be detected without a dialog. */
export async function stubPrint(page: Page) {
    await page.evaluate(() => { (window as any).__printCalls = 0; window.print = () => { (window as any).__printCalls++; }; });
}

export async function printCalls(page: Page): Promise<number> {
    return page.evaluate(() => (window as any).__printCalls ?? 0);
}

/** A Figma "Print PDF" frame's expected content (test-data/design2027/pdf/<site>.json, dental/vision layout). */
export type PdfDesign = {
    pages: number;
    plans: Record<string, { name: string; about: DesignText[] }>;
    sections: Record<string, DesignText[]>;
    seasons: Record<'open' | 'closed', DesignText[]>;
    notInSeason: Record<'open' | 'closed', string[]>;
    table: { after: string; rows: Record<string, DesignText[]> };
    order: string[];
};

/**
 * Checks a results PDF against one Print PDF frame: every section, the season's enrollment
 * block, the plan table, "Best Match" only on the recommended plan, section order and page
 * count. `premium` (as shown on the Summary page) is checked when given.
 */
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

/** The bi-weekly premium shown in the Summary page's overview card (e.g. "$20.99"), if any. */
export async function summaryPremium(page: Page): Promise<string | undefined> {
    return normalize(await page.locator('body').innerText()).match(/Your 20\d\d Premium:? (\$[\d,]+\.\d{2})/)?.[1];
}
