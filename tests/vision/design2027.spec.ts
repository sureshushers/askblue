import { test, expect } from "../../fixtures/vision.fixture"
import type { Page } from "@playwright/test"
import design from "../../test-data/design2027/vision.json"
import { WelcomePage } from "../../pageobjects/vision/welcome.page"
import { AboutYouPage } from "../../pageobjects/vision/aboutyou.page"
import { FutureNeedsPage } from "../../pageobjects/vision/futureneeds.page"
import { FramesAndLensesPage } from "../../pageobjects/vision/framesandlenses.page"
import { ContactLensesPage } from "../../pageobjects/vision/contactlenses.page"
import { VisionCostsPage } from "../../pageobjects/vision/visioncosts.page"
import {
    expectDesignText, expectDesignTable, resetSession, saveResultsControl,
    downloadResultsPdf, pdfText, expectPdfText, stubPrint, printCalls,
} from "../../utils/design"

/**
 * AskBlue Vision vs the 2027 Figma design (the source of truth).
 * A failing test lists every design string or element missing from the live site.
 *
 *   npx playwright test --project=vision --grep @Design2027
 */

const tags = (id: string) => ({ tag: ['@Design2027', `@${id}`, '@Vision'] });

type Plan = 'standardOption' | 'highOption';

/** Full flow to the Summary with Self + One coverage. High Option = anticipates specialty contact lenses. */
async function toSummary(page: Page, plan: Plan) {
    const welcome = new WelcomePage(page);
    const aboutYou = new AboutYouPage(page);
    const future = new FutureNeedsPage(page);
    const frames = new FramesAndLensesPage(page);
    const contacts = new ContactLensesPage(page);
    const costs = new VisionCostsPage(page);

    await welcome.__init__();
    await resetSession(page);
    await welcome.__init__();
    await welcome.navigateToNextPage(true);

    await aboutYou.rdoFederalEmployee.click();
    await aboutYou.rdoSelfAndOne.click();
    await aboutYou.clickNext();

    await (plan === 'highOption' ? future.selectSpecialtyContactLenses() : future.selectNoneOfTheAbove());
    await future.clickNext();

    await frames.rdoFramesLowerPremiumLowerAllowance.click();
    await frames.rdoSpecialtyLensHigherCopaysLowerPremium.click();
    await frames.clickNext();

    await contacts.rdoLowerAllowanceLowerPremium.click();
    await contacts.rdoNoCoverageLowerPremium.click();
    await contacts.clickNext();

    await costs.selectHigherPremiumForUnexpectedNeeds(1);
    await costs.clickNext();

    await expect(page.locator('h1'), `Flow should recommend ${design.summary.plans[plan].name}`).toContainText(design.summary.plans[plan].name);
}

const isOpenSeason = () => {
    const now = new Date();
    return now >= new Date('2026-11-09T00:00:00-05:00') && now <= new Date('2026-12-14T23:59:59-05:00');
};

// ---------------------------------------------------------------- Entry pages

test('DSN-08 Vision start page matches the design', tags('DSN-08'), async ({ welcomePage, page }) => {
    await expectDesignText(page, 'Vision start page', design.entry.start);
});

test('DSN-09 Vision member page matches the design', tags('DSN-09'), async ({ welcomePage, page }) => {
    await welcomePage.selectMemberStatus(true);
    await expectDesignText(page, 'Vision member page', design.entry.member);
});

test('DSN-10 Vision non-member page matches the design, including the video link', tags('DSN-10'), async ({ welcomePage, page }) => {
    await welcomePage.selectMemberStatus(false);
    await expectDesignText(page, 'Vision non-member page', design.entry.nonMember);
    await expect.soft(page.getByRole('link', { name: /Watch this short video/ }), 'Video link (ASKB-123)').toBeVisible();
});

test('DSN-11 Vision footer links, FEDVIP logo and social icons match the design', tags('DSN-11'), async ({ welcomePage, page }) => {
    const footer = page.getByRole('contentinfo');
    await expectDesignText(footer, 'Vision footer links', design.entry.footerLinks);
    await expect.soft(footer.getByRole('img', { name: /FEDVIP/i }), 'FEDVIP logo').toBeVisible();
    const missing: string[] = [];
    for (const icon of design.entry.socialIcons) {
        if (!(await footer.getByRole('link', { name: new RegExp(`^${icon}\\b`, 'i') }).count())) missing.push(icon);
    }
    expect.soft(missing, 'Vision footer: social icons from the design are missing').toEqual([]);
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

test('DSN-19 Good News boxes describe Dental and Medical with the right buttons', tags('DSN-19'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    const g = design.summary.goodNews;
    await expectDesignText(page, 'Good News', [g.heading, ...g.dental, ...g.medical]);
    await expect.soft(page.getByRole('link', { name: 'Find a Dental Plan' }), 'Find a Dental Plan').toHaveAttribute('href', /bcbsfepdental\.com/);
    await expect.soft(page.getByRole('link', { name: 'Find a Medical Plan' }), 'Find a Medical Plan').toHaveAttribute('href', /fepblue\.org/);
});

test('DSN-20 Your Responses has a tile with an Edit control for every step', tags('DSN-20'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await expectDesignText(page, 'Your Responses', [...design.summary.responses, ...design.summary.responseSections]);
    const missing: string[] = [];
    for (const section of design.summary.responseSections) {
        if (!(await page.getByRole('link', { name: `Edit ${section}` }).or(page.getByRole('button', { name: `Edit ${section}` })).count())) missing.push(section);
    }
    expect.soft(missing, 'Your Responses: tiles without an Edit control').toEqual([]);
});

// ---------------------------------------------------------------- Summary: Vision specifics

test('DSN-37 "About" text and bullets match the design for Standard and High Option', tags('DSN-37'), async ({ page }) => {
    for (const plan of ['standardOption', 'highOption'] as Plan[]) {
        await test.step(design.summary.plans[plan].name, async () => {
            await toSummary(page, plan);
            await expectDesignText(page, `About ${design.summary.plans[plan].name}`, design.summary.plans[plan].about);
        });
    }
});

test('DSN-38 BENEFEDS enrollment details and FAQs match the design', tags('DSN-38'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await expectDesignText(page, 'Enrollment and FAQs', [...design.summary.enrollmentClosed.slice(4), ...design.summary.faq]);
    await expect.soft(page.getByRole('link', { name: /BENEFEDS\.gov/ }), 'BENEFEDS.gov link').toHaveAttribute('href', /benefeds/i);
    await expect.soft(page.getByRole('link', { name: /1-877-888-FEDS/ }), 'BENEFEDS phone link').toHaveAttribute('href', /tel:/);
});

test('DSN-39 "Explore Your Plan Options" table matches the design', tags('DSN-39'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    const p = design.summary.planOptions;
    await expectDesignText(page, 'Explore Your Plan Options', [...p.intro, ...p.notes, p.link]);
    await expectDesignTable(page, 'Vision plan options', p.rows);
});

test('DSN-40 "See if Your Provider is in Our Network" matches the design', tags('DSN-40'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await expectDesignText(page, 'Find a Provider', design.summary.findProvider);
});

// ---------------------------------------------------------------- PDF download and print

test('DSN-41 Download saves the results as a PDF', tags('DSN-41'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await downloadResultsPdf(page);
});

test('DSN-42 Downloaded PDF has the recommended plan, 2027 premium and key sections', tags('DSN-42'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    const text = await pdfText(await downloadResultsPdf(page));
    expectPdfText(text, 'Results PDF', [design.summary.plans.standardOption.name, ...design.pdf]);
});

test('DSN-43 Print opens the browser print dialog', tags('DSN-43'), async ({ page }) => {
    await toSummary(page, 'standardOption');
    await stubPrint(page);
    await expect(saveResultsControl(page, 'Print'), 'Design: "Save your results: Print" control').toBeVisible();
    const popup = page.waitForEvent('popup', { timeout: 5_000 }).catch(() => null);
    await saveResultsControl(page, 'Print').click();
    const opened = await popup;
    expect(opened !== null || (await printCalls(page)) > 0, 'Print should open the print dialog or a printable PDF').toBe(true);
});
