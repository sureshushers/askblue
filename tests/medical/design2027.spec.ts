import { test, expect } from "../../fixtures/medical.fixture"
import type { Page } from "@playwright/test"
import design from "../../test-data/design2027/medical.json"
import landing from "../../test-data/design2027/landing.json"
import { WelcomePage } from "../../pageobjects/medical/welcome.page"
import { IntroPage } from "../../pageobjects/medical/intro.page"
import { AboutYouSection } from "../../pageobjects/medical/aboutyou.section"
import { HealthNeedsPage } from "../../pageobjects/medical/healthneeds.page"
import { UpcomingCarePage } from "../../pageobjects/medical/upcomingcare.page"
import { MedicationNeedsPage } from "../../pageobjects/medical/medicationneeds.page"
import { ProviderPreferencesPage } from "../../pageobjects/medical/providerpreferences.page"
import {
    expectDesignText, expectNoDesignText, expectDesignTable, resetSession, saveResultsControl,
    emailModal, downloadResultsPdf, pdfText, expectPdfText, stubPrint, printCalls,
} from "../../utils/design"

/**
 * AskBlue Medical vs the 2027 Figma design (the source of truth).
 *
 * A failing test here means the live site differs from the design: each failure
 * lists every design string or element that is missing, ready to raise as a defect.
 * Tests are numbered DSN-xx to match the approved design test list.
 *
 *   npx playwright test --project=medical --grep @Design2027
 */

const tags = (id: string) => ({ tag: ['@Design2027', `@${id}`, '@Medical'] });

type Member = 'employedFehb' | 'retiredFehb' | 'retiredPshb';
type Plan = 'focusOption' | 'basicOption' | 'standardOption';

/**
 * Runs the full flow to the Summary page with Self + One coverage (as in the design frames).
 * Plan steering: Standard = takes specialty drugs; Basic = predictable costs/no deductible;
 * Focus = lowest premiums (Focus is only reachable without Medicare, i.e. employed).
 */
async function toSummary(page: Page, member: Member, plan: Plan) {
    const welcome = new WelcomePage(page);
    const aboutYou = new AboutYouSection(page);
    const health = new HealthNeedsPage(page);
    const future = new UpcomingCarePage(page);
    const meds = new MedicationNeedsPage(page);
    const budget = new ProviderPreferencesPage(page);

    await welcome.__init__();
    await resetSession(page);
    await welcome.__init__();
    await welcome.navigateToNextPage(true);
    await new IntroPage(page).navigateToNextPage();

    if (member === 'retiredPshb') {
        await aboutYou.rdoPostalServiceHealth.click();
        await aboutYou.rdoRetired.click();
    } else {
        await aboutYou.rdoFederalEmployeesHealth.click();
        await (member === 'employedFehb' ? aboutYou.rdoEmployed : aboutYou.rdoRetired).click();
        // The design's employed example is a Department of Energy employee.
        if (await aboutYou.rdoDepartmentOfEnengy.isVisible()) await aboutYou.rdoDepartmentOfEnengy.click();
    }
    await aboutYou.rodSelfAndOne.click();
    await aboutYou.clickNext();

    await (member === 'employedFehb' ? health.selectMedicareNo() : health.selectMedicareYes());
    await health.selectChronicConditionNo();
    await health.clickNext();

    await future.selectSeeingSpecialistNo();
    await future.selectUpcomingProcedureNo();
    await future.selectGivingBirthNo();
    await future.clickNext();

    await meds.selectGenericDrugs();
    await (plan === 'standardOption' ? meds.selectSpecialtyDrugsYes() : meds.selectSpecialtyDrugsNo());
    await meds.clickNext();

    await (plan === 'focusOption' ? budget.selectLowestPremiums() : budget.selectNoDeductible());
    await budget.clickNext();

    await expect(page.locator('h1'), `Flow should recommend ${design.summary.plans[plan].name}`).toContainText(design.summary.plans[plan].name);
}

const isOpenSeason = () => {
    // Open Season 2026 per the design banner: Mon Nov 9 through Mon Dec 14, 2026.
    const now = new Date();
    return now >= new Date('2026-11-09T00:00:00-05:00') && now <= new Date('2026-12-14T23:59:59-05:00');
};

// ---------------------------------------------------------------- Integrated Landing Page

test.describe('Integrated Landing Page', () => {
    // The landing page URL isn't known yet; set PLAYWRIGHT_LANDING_URL to run these.
    const url = process.env.PLAYWRIGHT_LANDING_URL;
    test.skip(!url, 'Set PLAYWRIGHT_LANDING_URL to the integrated landing page URL');
    test.beforeEach(async ({ page }) => { await page.goto(url!); });

    test('DSN-01 Landing page heading and "Just AskBlue" intro match the design', tags('DSN-01'), async ({ page }) => {
        await expectDesignText(page, 'Landing header', landing.header);
    });

    test('DSN-02 Plan finder cards list who each finder is available to and link to the right site', tags('DSN-02'), async ({ page }) => {
        for (const card of Object.values(landing.cards)) {
            await expectDesignText(page, `${card.title} card`, [card.title, 'Available to:', ...card.availableTo, card.button]);
            const button = page.getByRole('link', { name: card.button }).or(page.getByRole('button', { name: card.button })).first();
            await expect.soft(button, `${card.button} should link to ${card.host}`).toHaveAttribute('href', new RegExp(card.host));
        }
    });

    test('DSN-03 Eligibility help links to OPM.gov and BENEFEDS.gov and the footer disclaimer is shown', tags('DSN-03'), async ({ page }) => {
        await expectDesignText(page, 'Eligibility box and footer', [...landing.eligibility, ...landing.footer]);
        for (const link of landing.eligibilityLinks) {
            await expect.soft(page.getByRole('link', { name: link }), `${link} link`).toBeVisible();
        }
    });
});

// ---------------------------------------------------------------- Entry page

test('DSN-04 Medical start page matches the design', tags('DSN-04'), async ({ welcomePage, page }) => {
    await expectDesignText(page, 'Medical start page', design.entry.start);
});

test('DSN-11 Medical footer links and social icons match the design', tags('DSN-11'), async ({ welcomePage, page }) => {
    const footer = page.getByRole('contentinfo');
    await expectDesignText(footer, 'Medical footer links', design.entry.footerLinks);
    const missing: string[] = [];
    for (const icon of design.entry.socialIcons) {
        if (!(await footer.getByRole('link', { name: new RegExp(`^${icon}\\b`, 'i') }).count())) missing.push(icon);
    }
    expect.soft(missing, 'Medical footer: social icons from the design are missing').toEqual([]);
});

// ---------------------------------------------------------------- Email results modal

test('DSN-12 Download opens the "Email your results" modal with the design fields', tags('DSN-12'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    await expect(saveResultsControl(page, 'Download'), 'Design: "Save your results: Download" control').toBeVisible();
    await saveResultsControl(page, 'Download').click();
    await expect(emailModal(page), 'Email results modal should open').toBeVisible();
    await expectDesignText(emailModal(page), 'Email modal', design.emailModal.texts);
    await expect.soft(emailModal(page).getByRole('checkbox'), 'Sign-up checkbox').toBeVisible();
});

test('DSN-13 Email modal will not submit with missing or invalid details', tags('DSN-13'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    await expect(saveResultsControl(page, 'Download'), 'Design: "Save your results: Download" control').toBeVisible();
    await saveResultsControl(page, 'Download').click();
    const modal = emailModal(page);
    await expect(modal, 'Email results modal should open').toBeVisible();

    await modal.getByRole('button', { name: 'Submit' }).click();
    await expect.soft(modal, 'Empty form must not submit').toBeVisible();

    await modal.getByLabel(/First Name/).fill('Test');
    await modal.getByLabel(/Last Name/).fill('Automation');
    await modal.getByLabel(/Email Address/).fill('not-an-email');
    await modal.getByRole('button', { name: 'Submit' }).click();
    await expect.soft(modal, 'Invalid email must not submit').toBeVisible();
});

test('DSN-14 Closing the email modal returns to the Summary page', tags('DSN-14'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    await expect(saveResultsControl(page, 'Download'), 'Design: "Save your results: Download" control').toBeVisible();
    await saveResultsControl(page, 'Download').click();
    const modal = emailModal(page);
    await expect(modal, 'Email results modal should open').toBeVisible();
    await modal.getByRole('button', { name: /close/i }).click();
    await expect(modal).toBeHidden();
    await expect(page.locator('h1')).toContainText(design.summary.plans.focusOption.name);
});

// ---------------------------------------------------------------- Summary: common sections

test('DSN-15 Summary header has Start Over and "Save your results: Download / Print"', tags('DSN-15'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    await expectDesignText(page, 'Summary header', design.summary.header);
    await expect.soft(saveResultsControl(page, 'Download'), 'Download control').toBeVisible();
    await expect.soft(saveResultsControl(page, 'Print'), 'Print control').toBeVisible();
});

test('DSN-16 Overview card shows 2027 premium, coverage sentence, enrollment code and 2027 brochure', tags('DSN-16'), async ({ page }) => {
    for (const plan of ['focusOption', 'basicOption', 'standardOption'] as Plan[]) {
        await test.step(design.summary.plans[plan].name, async () => {
            await toSummary(page, 'employedFehb', plan);
            const o = design.summary.overview;
            await expectDesignText(page, `${design.summary.plans[plan].name} overview`, [
                `${design.summary.plans[plan].name} Overview`, o.coverageSelfAndOne, o.premiumLabel, o.biweeklySelfAndOne,
                o.enrollmentCodeLabel, o.downloadPlanDetails, design.summary.plans[plan].brochure,
            ]);
        });
    }
});

test('DSN-17 Closed Season enrollment block matches the design', tags('DSN-17'), async ({ page }) => {
    test.skip(isOpenSeason(), 'Closed Season content only shows outside Open Season');
    await toSummary(page, 'employedFehb', 'focusOption');
    await expectDesignText(page, 'Closed Season enrollment', [...design.summary.enrollmentClosed, design.summary.qleEmployedFehb]);
});

test('DSN-18 Open Season enrollment block matches the design', tags('DSN-18'), async ({ page }) => {
    test.skip(!isOpenSeason(), 'Open Season content only shows Nov 9 - Dec 14, 2026');
    await toSummary(page, 'employedFehb', 'focusOption');
    await expectDesignText(page, 'Open Season enrollment', design.summary.enrollmentOpen);
});

test('DSN-19 Good News boxes describe Dental and Vision with the right buttons', tags('DSN-19'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    const g = design.summary.goodNews;
    await expectDesignText(page, 'Good News', [g.heading, ...g.dental, ...g.vision]);
    await expect.soft(page.getByRole('link', { name: 'Find a Dental Plan' }), 'Find a Dental Plan').toHaveAttribute('href', /bcbsfepdental\.com/);
    await expect.soft(page.getByRole('link', { name: 'Find a Vision Plan' }), 'Find a Vision Plan').toHaveAttribute('href', /bcbsfepvision\.com/);
});

test('DSN-20 Your Responses has a tile with an Edit control for every step', tags('DSN-20'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    await expectDesignText(page, 'Your Responses', [...design.summary.responses, ...design.summary.responseSections]);
    const missing: string[] = [];
    for (const section of design.summary.responseSections) {
        if (!(await page.getByRole('link', { name: `Edit ${section}` }).or(page.getByRole('button', { name: `Edit ${section}` })).count())) missing.push(section);
    }
    expect.soft(missing, 'Your Responses: tiles without an Edit control').toEqual([]);
});

// ---------------------------------------------------------------- Summary: Medical specifics

test('DSN-21 "About <plan>" text and bullets match the design for each plan', tags('DSN-21'), async ({ page }) => {
    for (const plan of ['focusOption', 'basicOption', 'standardOption'] as Plan[]) {
        await test.step(design.summary.plans[plan].name, async () => {
            await toSummary(page, 'employedFehb', plan);
            await expectDesignText(page, `About ${design.summary.plans[plan].name}`, design.summary.plans[plan].about);
        });
    }
});

test('DSN-22 Plan comparison cards show the design bullets and Best Match on the recommended plan only', tags('DSN-22'), async ({ page }) => {
    const c = design.summary.planCards;
    for (const plan of ['focusOption', 'basicOption', 'standardOption'] as Plan[]) {
        await test.step(design.summary.plans[plan].name, async () => {
            await toSummary(page, 'employedFehb', plan);
            await expectDesignText(page, 'Plan cards', [...c.intro, ...c.focusOption, ...c.basicOption, ...c.standardOption]);
            const card = page.locator('div').filter({ has: page.getByRole('heading', { level: 2, name: design.summary.plans[plan].name }) })
                .filter({ hasText: 'Best Match' }).last();
            await expect.soft(card, `Best Match should sit on ${design.summary.plans[plan].name}`).toBeVisible();
            await expect.soft(page.getByText('Best Match', { exact: true }).filter({ visible: true }), 'Only one Best Match label').toHaveCount(1);
        });
    }
});

test('DSN-23 "All of Our Plans Include" lists the four design items', tags('DSN-23'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    await expectDesignText(page, 'All of Our Plans Include', design.summary.allPlansInclude);
});

test('DSN-24 Out-of-Pocket Cost Options table matches the design', tags('DSN-24'), async ({ page, resultsPage }) => {
    await toSummary(page, 'employedFehb', 'basicOption');
    await resultsPage.tabCostOptions.click();
    await expectDesignTable(page, 'Out-of-Pocket Cost Options', design.summary.costTable.rows);
    await expectDesignText(page, 'Cost table notes', [...design.summary.costTable.notes, 'Learn More About BCBS FEP Blue Basic']);
});

test('DSN-25 Retired PSHB Basic shows the Medicare-specific "About" text', tags('DSN-25'), async ({ page }) => {
    await toSummary(page, 'retiredPshb', 'basicOption');
    await expectDesignText(page, 'About FEP Blue Basic (Retired PSHB)', design.summary.plans.basicOption.aboutRetiredMedicare);
    await expectDesignText(page, 'QLE (Retired PSHB)', [design.summary.qleRetiredPshb]);
});

test('DSN-26 Retired PSHB shows the MPDP section with Focus, Basic and Standard columns', tags('DSN-26'), async ({ page }) => {
    await toSummary(page, 'retiredPshb', 'basicOption');
    const m = design.summary.mpdp;
    await expectDesignText(page, 'MPDP (PSHB)', [m.pshbHeading, m.intro, m.columns.focusOption, m.columns.basicOption, m.columns.standardOption, m.note, m.link]);
    const rows = Object.fromEntries(Object.entries(m.rows).map(([label, cols]) => [label, Object.values(cols).flat()]));
    await expectDesignTable(page, 'MPDP table (PSHB)', rows);
});

test('DSN-27 Retired FEHB shows the MPDP section with Basic and Standard columns only', tags('DSN-27'), async ({ page }) => {
    await toSummary(page, 'retiredFehb', 'basicOption');
    const m = design.summary.mpdp;
    await expectDesignText(page, 'MPDP (FEHB)', [m.fehbHeading, m.intro, m.columns.basicOption, m.columns.standardOption, m.note, m.link]);
    await expectNoDesignText(page, 'MPDP (FEHB)', [m.columns.focusOption]);
    const rows = Object.fromEntries(Object.entries(m.rows).map(([label, cols]) => [label, [...(cols.basicOption ?? []), ...(cols.standardOption ?? [])]]));
    await expectDesignTable(page, 'MPDP table (FEHB)', rows);
});

test('DSN-28 FEHB Blue Focus never shows the MPDP section', tags('DSN-28'), async ({ page }) => {
    // Board note: "FEP MPDP is not available for FEHB Blue Focus members."
    await toSummary(page, 'employedFehb', 'focusOption');
    await expectNoDesignText(page, 'FEHB Blue Focus', [design.summary.mpdp.fehbHeading, design.summary.mpdp.columns.focusOption]);
});

test('DSN-29 Employed FEHB has no MPDP section for any plan', tags('DSN-29'), async ({ page }) => {
    for (const plan of ['basicOption', 'standardOption'] as Plan[]) {
        await test.step(design.summary.plans[plan].name, async () => {
            await toSummary(page, 'employedFehb', plan);
            await expectNoDesignText(page, `Employed FEHB ${plan}`, [design.summary.mpdp.fehbHeading, design.summary.mpdp.pshbHeading]);
        });
    }
});

test('DSN-30 MPDP accordion collapses and expands', tags('DSN-30'), async ({ page }) => {
    await toSummary(page, 'retiredPshb', 'basicOption');
    const heading = page.getByText(design.summary.mpdp.pshbHeading);
    await expect(heading, 'MPDP heading').toBeVisible();
    const toggle = page.getByRole('button', { name: new RegExp(design.summary.mpdp.pshbHeading.split(' for ')[0]) }).first();
    const note = page.getByText(design.summary.mpdp.note);
    const startOpen = await note.isVisible();
    await toggle.click();
    await expect.soft(note, 'Accordion should toggle its content').toBeVisible({ visible: !startOpen });
    await toggle.click();
    await expect.soft(note, 'Accordion should toggle back').toBeVisible({ visible: startOpen });
});

test('DSN-31 Retired FEHB enrollment shows the OPM retirement email link', tags('DSN-31'), async ({ page }) => {
    await toSummary(page, 'retiredFehb', 'basicOption');
    await expectDesignText(page, 'Retired FEHB enrollment', [design.summary.retiredFehbOpmEmail]);
    await expect.soft(page.getByRole('link', { name: 'retire@opm.gov' }), 'retire@opm.gov mailto link').toHaveAttribute('href', /mailto:retire@opm\.gov/);
});

test('DSN-32 Help block shows Skye, the phone number, live-agent hours and Contact Us', tags('DSN-32'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    await expectDesignText(page, 'Help block', design.summary.help);
    await expect.soft(page.getByRole('link', { name: /800-411-BLUE/ }), 'Phone link').toHaveAttribute('href', /tel:/);
});

// ---------------------------------------------------------------- PDF download and print

test('DSN-41 Download saves the results as a PDF', tags('DSN-41'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    await downloadResultsPdf(page);
});

test('DSN-42 Downloaded PDF has the recommended plan, 2027 premium, enrollment code and key sections', tags('DSN-42'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    const code = (await page.getByText(/Enrollment code/i).first().locator('xpath=..').innerText()).match(/\b(\d{3}|3[35][A-F])\b/)?.[1];
    const text = await pdfText(await downloadResultsPdf(page));
    expectPdfText(text, 'Results PDF', [design.summary.plans.focusOption.name, ...design.pdf, ...(code ? [code] : [])]);
});

test('DSN-43 Print opens the browser print dialog', tags('DSN-43'), async ({ page }) => {
    await toSummary(page, 'employedFehb', 'focusOption');
    await stubPrint(page);
    await expect(saveResultsControl(page, 'Print'), 'Design: "Save your results: Print" control').toBeVisible();
    const popup = page.waitForEvent('popup', { timeout: 5_000 }).catch(() => null);
    await saveResultsControl(page, 'Print').click();
    const opened = await popup;
    expect(opened !== null || (await printCalls(page)) > 0, 'Print should open the print dialog or a printable PDF').toBe(true);
});
