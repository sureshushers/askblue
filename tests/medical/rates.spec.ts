import { test, expect } from "../../fixtures/medical.fixture"
import content from "../../test-data/medical.content.json"
import rates from "../../test-data/medical.rates.json"
import { WelcomePage } from "../../pageobjects/medical/welcome.page"
import { IntroPage } from "../../pageobjects/medical/intro.page"

/**
 * Premium + enrollment code shown on the Summary page, checked against
 * test-data/medical.rates.json for every program x plan x coverage (18 combos).
 *
 * Only the recommended plan's bi-weekly premium and code are shown, so each combo
 * runs its own flow, steered to the plan under test:
 *   Standard - takes specialty drugs
 *   Basic    - no needs, prefers predictable costs/no deductible
 *   Focus    - no needs, prefers lowest premiums
 * Monthly rates are kept in the data file but aren't displayed by the site.
 */

type Program = 'fehb' | 'pshb';
type Plan = 'standardOption' | 'basicOption' | 'focusOption';
type Coverage = 'selfOnly' | 'selfAndOne' | 'family';

const coverageLabel: Record<Coverage, string> = { selfOnly: 'Self Only', selfAndOne: 'Self + One', family: 'Self & Family' };

test('Premium rates and enrollment codes match the published rates', { tag: ['@Rates', '@Medical'] }, async ({
    page, aboutyouPageMember, healthNeedsPage, upcomingCarePage, medicationNeedsPage, providerPreferencesPage, resultsPage,
}) => {
    test.setTimeout(5 * 60_000);
    const welcomePage = new WelcomePage(page);
    const introPage = new IntroPage(page);

    for (const program of ['fehb', 'pshb'] as Program[]) {
        for (const plan of ['standardOption', 'basicOption', 'focusOption'] as Plan[]) {
            for (const coverage of ['selfOnly', 'selfAndOne', 'family'] as Coverage[]) {
                const expected = rates[program][plan][coverage];
                await test.step(`${program.toUpperCase()} ${content.recommendation[plan]} ${coverageLabel[coverage]}`, async () => {
                    // aboutyouPageMember already started the first flow; every later combo starts over.
                    // The site saves answers in browser storage and resumes them, so wipe it first.
                    if (!(await aboutyouPageMember.rdoFederalEmployeesHealth.isVisible())) {
                        await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
                        await page.context().clearCookies();
                        await welcomePage.__init__();
                        await welcomePage.navigateToNextPage(true);
                        await introPage.navigateToNextPage();
                    }

                    if (program === 'fehb') {
                        await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoFederalEmployeesHealth);
                        await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoEmployed);
                        await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoDepartmentOfDefense);
                    } else {
                        await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoPostalServiceHealth);
                        await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoEmployed);
                    }
                    await aboutyouPageMember.selectRadio({ selfOnly: aboutyouPageMember.rdoSelfOnly, selfAndOne: aboutyouPageMember.rodSelfAndOne, family: aboutyouPageMember.rdoFamily }[coverage]);
                    await aboutyouPageMember.clickNext();

                    await healthNeedsPage.selectMedicareNo();
                    await healthNeedsPage.selectChronicConditionNo();
                    await healthNeedsPage.clickNext();

                    await upcomingCarePage.selectSeeingSpecialistNo();
                    await upcomingCarePage.selectUpcomingProcedureNo();
                    await upcomingCarePage.selectGivingBirthNo();
                    await upcomingCarePage.clickNext();

                    await medicationNeedsPage.selectGenericDrugs();
                    if (plan === 'standardOption') await medicationNeedsPage.selectSpecialtyDrugsYes();
                    else await medicationNeedsPage.selectSpecialtyDrugsNo();
                    await medicationNeedsPage.clickNext();

                    if (plan === 'focusOption') await providerPreferencesPage.selectLowestPremiums();
                    else await providerPreferencesPage.selectNoDeductible();
                    await providerPreferencesPage.clickNext();

                    await expect(resultsPage.txtRecommendedPlanHeading, 'Flow should land on the plan under test.').toContainText(content.recommendation[plan]);
                    const shown = await resultsPage.getPremiumOverview();
                    expect.soft(shown.year, 'Premium year').toBe(rates.year);
                    expect.soft(shown.coverage, 'Coverage label').toBe(coverageLabel[coverage]);
                    expect.soft(shown.biweekly, 'Bi-weekly premium').toBe(expected.biweekly);
                    expect.soft(shown.code, 'Enrollment code').toBe(expected.code);
                });
            }
        }
    }
});
