import { expect, type Page } from "@playwright/test"
import design from "../test-data/design2027/medical.json"
import { WelcomePage } from "../pageobjects/medical/welcome.page"
import { IntroPage } from "../pageobjects/medical/intro.page"
import { AboutYouSection } from "../pageobjects/medical/aboutyou.section"
import { HealthNeedsPage } from "../pageobjects/medical/healthneeds.page"
import { UpcomingCarePage } from "../pageobjects/medical/upcomingcare.page"
import { MedicationNeedsPage } from "../pageobjects/medical/medicationneeds.page"
import { ProviderPreferencesPage } from "../pageobjects/medical/providerpreferences.page"
import { resetSession } from "./design"

/** Shared flow for the 2027 design specs (design2027.spec.ts, designPdf2027.spec.ts). */

export type Member = 'employedFehb' | 'retiredFehb' | 'employedPshb' | 'retiredPshb';
export type Plan = 'focusOption' | 'basicOption' | 'standardOption';

/**
 * Runs the full flow to the Summary page with Self + One coverage (as in the design frames).
 * Plan steering: Standard = takes specialty drugs; Basic = predictable costs/no deductible;
 * Focus = lowest premiums (Focus is only reachable without Medicare, i.e. employed).
 */
export async function toSummary(page: Page, member: Member, plan: Plan, onPage?: (name: string) => Promise<void>) {
    const at = async (name: string) => { await onPage?.(name); };
    const welcome = new WelcomePage(page);
    const aboutYou = new AboutYouSection(page);
    const health = new HealthNeedsPage(page);
    const future = new UpcomingCarePage(page);
    const meds = new MedicationNeedsPage(page);
    const budget = new ProviderPreferencesPage(page);
    const employed = member === 'employedFehb' || member === 'employedPshb';

    await welcome.__init__();
    await resetSession(page);
    await welcome.__init__();
    await at('welcome');
    await welcome.navigateToNextPage(true);
    await at('intro');
    await new IntroPage(page).navigateToNextPage();
    await at('about-you');

    if (member === 'employedPshb' || member === 'retiredPshb') {
        await aboutYou.selectRadio(aboutYou.rdoPostalServiceHealth);
        await aboutYou.selectRadio(employed ? aboutYou.rdoEmployed : aboutYou.rdoRetired);
    } else {
        await aboutYou.selectRadio(aboutYou.rdoFederalEmployeesHealth);
        await aboutYou.selectRadio(employed ? aboutYou.rdoEmployed : aboutYou.rdoRetired);
        // The design's FEHB example is a Department of Energy employee.
        if (await aboutYou.rdoDepartmentOfEnengy.isVisible()) await aboutYou.selectRadio(aboutYou.rdoDepartmentOfEnengy);
    }
    await aboutYou.selectRadio(aboutYou.rodSelfAndOne);
    await aboutYou.clickNext();
    await at('health-needs');

    await (employed ? health.selectMedicareNo() : health.selectMedicareYes());
    await health.selectChronicConditionNo();
    await health.clickNext();
    await at('upcoming-care');

    await future.selectSeeingSpecialistNo();
    await future.selectUpcomingProcedureNo();
    await future.selectGivingBirthNo();
    await future.clickNext();
    await at('medications');

    await meds.selectGenericDrugs();
    await (plan === 'standardOption' ? meds.selectSpecialtyDrugsYes() : meds.selectSpecialtyDrugsNo());
    await meds.clickNext();
    await at('budget');

    await (plan === 'focusOption' ? budget.selectLowestPremiums() : budget.selectNoDeductible());
    await budget.clickNext();

    await expect(page.locator('h1'), `Flow should recommend ${design.summary.plans[plan].name}`).toContainText(design.summary.plans[plan].name);
}

export const isOpenSeason = () => {
    // Open Season 2026 per the design banner: Mon Nov 9 through Mon Dec 14, 2026.
    const now = new Date();
    return now >= new Date('2026-11-09T00:00:00-05:00') && now <= new Date('2026-12-14T23:59:59-05:00');
};

export type Season = 'open' | 'closed';

/** Dates used to force a season. Open Season 2026 = Nov 9 - Dec 14; closed = any other day. */
export const SEASON_DATES: Record<Season, string> = {
    open: '2026-11-20T12:00:00-05:00',
    closed: '2027-02-01T12:00:00-05:00',
};

/**
 * By default the browser keeps its REAL clock, so a baseline screenshot shows exactly what the site shows today (footer
 * copyright year, season banner and all). Set BASELINE_PIN_SEASON=1 to pin the browser's Date to a day inside/outside Open
 * Season instead, so both banners can be captured on any real day (note: the footer year then follows the pinned date).
 * Call BEFORE the first navigation. Only affects client-side Date.
 */
export async function setSeason(page: Page, season: Season) {
    if (process.env.BASELINE_PIN_SEASON !== '1') return;
    await page.clock.setFixedTime(new Date(SEASON_DATES[season]));
}
