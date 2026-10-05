import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Helpers for the 2027 Figma design checks (tests/<site>/design2027.spec.ts).
 *
 * The design is the source of truth: every check lists ALL design strings the
 * live page is missing in one failure, so a single run gives a complete defect
 * list instead of stopping at the first mismatch.
 */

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
export async function expectDesignText(scope: Page | Locator, area: string, expected: string[]) {
    const text = await visibleText(scope);
    const missing = expected.filter(e => !text.includes(normalize(e)));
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
export async function expectDesignTable(page: Page, area: string, rows: Record<string, string[]>) {
    const problems: string[] = [];
    for (const [label, cells] of Object.entries(rows)) {
        const row = page.getByRole('row').filter({ hasText: label }).first();
        if (!(await row.isVisible())) { problems.push(`row missing: "${label}"`); continue; }
        const text = normalize(await row.innerText());
        for (const cell of cells) {
            // Tables compare data, not punctuation: drop the trailing full stop so "You pay nothing."
            // matches "You pay nothing" and "over $150." matches a footnoted "over $1501".
            if (!text.includes(normalize(cell).replace(/\.$/, ''))) problems.push(`"${label}" row missing: "${cell}"`);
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
    await saveResultsControl(page, 'Download').click();

    const modal = emailModal(page);
    if (await modal.isVisible({ timeout: 2_000 }).catch(() => false)) {
        await modal.getByLabel(/First Name/).fill('Test');
        await modal.getByLabel(/Last Name/).fill('Automation');
        await modal.getByLabel(/Email Address/).fill('askblue.automation@example.com');
        await modal.getByRole('button', { name: 'Submit' }).click();
    }

    const file = await download;
    expect(file.suggestedFilename(), 'Downloaded results should be a PDF').toMatch(/\.pdf$/i);
    const fs = await import('fs/promises');
    const buffer = await fs.readFile(await file.path());
    expect(buffer.subarray(0, 5).toString(), 'File content should be a PDF').toBe('%PDF-');
    return buffer;
}

/** Plain text of a PDF, normalized the same way as page text. */
export async function pdfText(buffer: Buffer): Promise<string> {
    // Import the library entry directly: pdf-parse's index runs a debug self-test when loaded as a script.
    const { default: pdfParse } = await import('pdf-parse/lib/pdf-parse.js' as string);
    return normalize((await pdfParse(buffer)).text);
}

/** Soft-asserts every string appears in the PDF text. */
export function expectPdfText(text: string, area: string, expected: string[]) {
    const missing = expected.filter(e => !text.includes(normalize(e)));
    expect.soft(missing, `${area}: design text not found in the PDF`).toEqual([]);
}

/** Replaces window.print with a counter so a print request can be detected without a dialog. */
export async function stubPrint(page: Page) {
    await page.evaluate(() => { (window as any).__printCalls = 0; window.print = () => { (window as any).__printCalls++; }; });
}

export async function printCalls(page: Page): Promise<number> {
    return page.evaluate(() => (window as any).__printCalls ?? 0);
}
