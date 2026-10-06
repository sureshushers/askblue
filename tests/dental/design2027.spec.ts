import { test, expect } from "../../fixtures/dental.fixture"
import type { Page } from "@playwright/test"
import design from "../../test-data/design2027/dental.json"
import pdfDesign from "../../test-data/design2027/pdf/dental.json"
import fs from "fs"
import path from "path"
import { WelcomePage } from "../../pageobjects/dental/welcome.page"
import { AboutYouPage } from "../../pageobjects/dental/aboutyou.page"
import { FutureNeedsPage } from "../../pageobjects/dental/futureneeds.page"
import { DentalCostsPage } from "../../pageobjects/dental/dentalcosts.page"
import { OrthodonticsPage } from "../../pageobjects/dental/orthodontics.page"
import {
    expectDesignText, expectDesignTable, resetSession, saveResultsControl,
    downloadResultsPdf, readPdf, expectPdfMatchesFrame, summaryPremium, stubPrint, printCalls, type PdfDesign,
} from "../../utils/design"
import { click } from "../../pageobjects/base.page"

/**
 * AskBlue Dental vs the 2027 Figma design (the source of truth).
 * A failing test lists every design string or element missing from the live site.
 *
 *   npx playwright test --project=dental --grep @Design2027
 */

// Design tests are paused for now - they all show as skipped. Set RUN_DESIGN_TESTS=1 to run them.
test.skip(!process.env.RUN_DESIGN_TESTS, 'Design tests are paused (set RUN_DESIGN_TESTS=1 to run them)');

const tags = (id: string) => ({ tag: ['@Design2027', `@${id}`, '@Dental'] });
const ZIP_CODE = '60611'; // ZIP used in the design's "Your Responses" tile

type Plan = 'standardOption' | 'highOption';

/** Full flow to the Summary with Self + One coverage. High Option = anticipates periodontal scaling. */
async function toSummary(page: Page, plan: Plan) {
    const welcome = new WelcomePage(page);
    const aboutYou = new AboutYouPage(page);
    const future = new FutureNeedsPage(page);
    const costs = new DentalCostsPage(page);
    const ortho = new OrthodonticsPage(page);

    await welcome.__init__();
    await resetSession(page);
    await welcome.__init__();
    await welcome.navigateToNextPage(true);

    await aboutYou.answerAsFederalEmployee(ZIP_CODE, 'selfAndOne');
    await aboutYou.clickNext();

    await (plan === 'highOption' ? future.selectPeriodontalScaling() : future.selectNoneOfTheAbove());
    await future.clickNext();

    await costs.selectRadio(costs.rdoLowerPremiumAnnualMax);
    await costs.selectHigherPremiumForUnexpectedNeeds(1);
    await costs.selectFlexibilityToSeeOutOfNetworkDentist(1);
    await costs.clickNext();

    await ortho.selectRadio(ortho.rdoLowerLifetimeMax);
    await ortho.clickNext();

    await expect(page.locator('h1'), `Flow should recommend ${design.summary.plans[plan].name}`).toContainText(design.summary.plans[plan].name);
}

const isOpenSeason = () => {
    const now = new Date();
    return now >= new Date('2026-11-09T00:00:00-05:00') && now <= new Date('2026-12-14T23:59:59-05:00');
};

// ---------------------------------------------------------------- Entry pages

test('DSN-05 Dental start page matches the design', tags('DSN-05'), async ({ welcomePage, page }) => {
    await expectDesignText(page, 'Dental start page', design.entry.start);
});

test('DSN-06 Dental member page matches the design', tags('DSN-06'), async ({ welcomePage, page }) => {
    await welcomePage.selectMemberStatus(true);
    await expectDesignText(page, 'Dental member page', design.entry.member);
});

test('DSN-07 Dental non-member page matches the design, including the video link', tags('DSN-07'), async ({ welcomePage, page }) => {
    await welcomePage.selectMemberStatus(false);
    await expectDesignText(page, 'Dental non-member page', design.entry.nonMember);
    await expect.soft(page.getByRole('link', { name: /Watch this short video/ }), 'Video link').toBeVisible();
});

test('DSN-11 Dental footer links, FEDVIP logo and social icons match the design', tags('DSN-11'), async ({ welcomePage, page }) => {
    const footer = page.getByRole('contentinfo');
    await expectDesignText(footer, 'Dental footer links', design.entry.footerLinks);
    await expect.soft(footer.getByRole('img', { name: /FEDVIP/i }), 'FEDVIP logo').toBeVisible();
    const missing: string[] = [];
    for (const icon of design.entry.socialIcons) {
        if (!(await footer.getByRole('link', { name: new RegExp(`^${icon}\\b`, 'i') }).count())) missing.push(icon);
    }
    expect.soft(missing, 'Dental footer: social icons from the design are missing').toEqual([]);
});

// ---------------------------------------------------------------- Summary: common sections

test('DSN-15 Summary header has Start Over and "Save your results: Download / Print"', tags('DSN-15'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await expectDesignText(page, 'Summary header', design.summary.header);
    await expect.soft(saveResultsControl(page, 'Download'), 'Download control').toBeVisible();
    await expect.soft(saveResultsControl(page, 'Print'), 'Print control').toBeVisible();
});

test('DSN-16 Overview card shows 2027 premium, coverage sentence and the Blue365 card', tags('DSN-16'), async ({ page }) => {
    for (const plan of ['standardOption', 'highOption'] as Plan[]) {
        await test.step(design.summary.plans[plan].name, async () => {
            await toSummary(page, plan);
            await expectDesignText(page, `${design.summary.plans[plan].name} overview`, [
                `${design.summary.plans[plan].name} Overview`, ...design.summary.overview, ...design.summary.blue365,
            ]);
        });
    }
});

test('DSN-17 Closed Season enrollment block matches the design', tags('DSN-17'), async ({ page }) => {
    test.skip(isOpenSeason(), 'Closed Season content only shows outside Open Season');
    await toSummary(page, 'standardOption');
    await expectDesignText(page, 'Closed Season enrollment', design.summary.enrollmentClosed);
});

test('DSN-18 Open Season enrollment block matches the design', tags('DSN-18'), async ({ page }) => {
    test.skip(!isOpenSeason(), 'Open Season content only shows Nov 9 - Dec 14, 2026');
    await toSummary(page, 'standardOption');
    await expectDesignText(page, 'Open Season enrollment', design.summary.enrollmentOpen);
});

test('DSN-19 Good News boxes describe Vision and Medical with the right buttons', tags('DSN-19'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    const g = design.summary.goodNews;
    await expectDesignText(page, 'Good News', [g.heading, ...g.vision, ...g.medical]);
    await expect.soft(page.getByRole('link', { name: 'Find a Vision Plan' }), 'Find a Vision Plan').toHaveAttribute('href', /bcbsfepvision\.com/);
    await expect.soft(page.getByRole('link', { name: 'Find a Medical Plan' }), 'Find a Medical Plan').toHaveAttribute('href', /fepblue\.org/);
});

test('DSN-20 Your Responses has a tile with an Edit control for every step', tags('DSN-20'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await expectDesignText(page, 'Your Responses', [...design.summary.responses, ...design.summary.responseSections, `ZIP Code: ${ZIP_CODE}`]);
    const missing: string[] = [];
    for (const section of design.summary.responseSections) {
        if (!(await page.getByRole('link', { name: `Edit ${section}` }).or(page.getByRole('button', { name: `Edit ${section}` })).count())) missing.push(section);
    }
    expect.soft(missing, 'Your Responses: tiles without an Edit control').toEqual([]);
});

// ---------------------------------------------------------------- Summary: Dental specifics

test('DSN-33 "About" text and bullets match the design for Standard and High Option', tags('DSN-33'), async ({ page }) => {
    for (const plan of ['standardOption', 'highOption'] as Plan[]) {
        await test.step(design.summary.plans[plan].name, async () => {
            await toSummary(page, plan);
            await expectDesignText(page, `About ${design.summary.plans[plan].name}`, design.summary.plans[plan].about);
        });
    }
});

test('DSN-34 BENEFEDS enrollment details and FAQs match the design', tags('DSN-34'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await expectDesignText(page, 'Enrollment and FAQs', [...design.summary.enrollmentClosed.slice(4), ...design.summary.faq]);
    await expect.soft(page.getByRole('link', { name: /BENEFEDS\.gov/ }), 'BENEFEDS.gov link').toHaveAttribute('href', /benefeds/i);
    await expect.soft(page.getByRole('link', { name: /1-877-888-FEDS/ }), 'BENEFEDS phone link').toHaveAttribute('href', /tel:/);
});

test('DSN-35 "Explore Your Plan Options" table matches the design', tags('DSN-35'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    const p = design.summary.planOptions;
    await expectDesignText(page, 'Explore Your Plan Options', [...p.intro, p.link]);
    await expectDesignTable(page, 'Dental plan options', p.rows);
});

test('DSN-36 Find a Dentist and the help block match the design', tags('DSN-36'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await expectDesignText(page, 'Find a Dentist and help', [...design.summary.findDentist, ...design.summary.help]);
    await expect.soft(page.getByRole('link', { name: /1-855-504-BLUE/ }), 'Phone link').toHaveAttribute('href', /tel:/);
});

// ---------------------------------------------------------------- PDF download and print

test('DSN-41 Download saves the results as a PDF', tags('DSN-41'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await downloadResultsPdf(page);
});

/**
 * DSN-42: the downloaded results PDF vs each Figma "Print PDF" frame (test-data/design2027/pdf/dental.json).
 * Live runs only check the current season's frames; PDF_DESIGN_DIR=<dir> checks <dir>/dental/<frame>.pdf instead.
 */
for (const frame of pdfDesign.frames) {
    test(`DSN-42 Results PDF matches Figma "Print PDF_${frame.frame}"`, { tag: ['@Design2027', '@DSN-42', '@DesignPdf', '@Dental'] }, async ({ page }) => {
        const season = frame.season as 'open' | 'closed';
        let buffer: Buffer;
        let premium: string | undefined;
        if (process.env.PDF_DESIGN_DIR) {
            const file = path.join(process.env.PDF_DESIGN_DIR, 'dental', `${frame.frame}.pdf`);
            test.skip(!fs.existsSync(file), `No PDF at ${file}`);
            buffer = fs.readFileSync(file);
        } else {
            test.skip((season === 'open') !== isOpenSeason(), `${season === 'open' ? 'Open' : 'Closed'} Season PDF; the site shows ${isOpenSeason() ? 'Open' : 'Closed'} Season content today`);
            await toSummary(page, frame.plan as Plan);
            premium = await summaryPremium(page);
            buffer = await downloadResultsPdf(page);
        }
        const { text, pages } = await readPdf(buffer);
        expectPdfMatchesFrame(text, pages, pdfDesign as unknown as PdfDesign, { plan: frame.plan, season }, premium);
    });
}

test('DSN-43 Print opens the browser print dialog', tags('DSN-43'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await stubPrint(page);
    await expect(saveResultsControl(page, 'Print'), 'Design: "Save your results: Print" control').toBeVisible();
    const popup = page.waitForEvent('popup', { timeout: 5_000 }).catch(() => null);
    await click(saveResultsControl(page, 'Print'));
    const opened = await popup;
    expect(opened !== null || (await printCalls(page)) > 0, 'Print should open the print dialog or a printable PDF').toBe(true);
});
