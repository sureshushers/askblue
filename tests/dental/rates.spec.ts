import { test, expect } from "../../fixtures/dental.fixture"
import content from "../../test-data/dental.content.json"
import rates from "../../test-data/dental.rates.json"
import { WelcomePage } from "../../pageobjects/dental/welcome.page"

/**
 * Premium shown on the Summary page, checked against test-data/dental.rates.json
 * (2027 Dental Rates Handout) for every rating area x plan x coverage.
 *
 * Dental premiums depend on the member's rating area, which the site works out
 * from the About You ZIP Code. One test per area (sample ZIP from the handout's
 * chart) plus International ("I do not live in the U.S."), which the chart puts
 * in area 1.
 *
 * Only the recommended plan's bi-weekly premium is shown, so each combo runs its
 * own flow, steered to the plan under test:
 *   High Option     - prefers the unlimited-coverage dental plan
 *   Standard Option - no High Option triggers
 * Dental shows no enrollment code.
 */

type Plan = 'highOption' | 'standardOption';
type Coverage = 'selfOnly' | 'selfAndOne' | 'family';

const coverageLabel: Record<Coverage, string> = { selfOnly: 'Self', selfAndOne: 'Self + 1', family: 'Family' };

const locations = [
    ...Object.entries(rates.areas).map(([area, { zip }]) => ({ name: `Area ${area} (ZIP ${zip})`, zip: zip as string | null, area })),
    { name: 'International', zip: null, area: rates.international.area },
];

for (const location of locations) {
    test(`Premium rates match the published rates - ${location.name}`, { tag: ['@Rates', '@Dental'] }, async ({
        page, aboutYouPageMember, futureNeedsPage, dentalCostsPage, orthodonticsPage, resultsPage,
    }) => {
        test.setTimeout(3 * 60_000);
        const welcomePage = new WelcomePage(page);
        const areaRates = rates.areas[location.area as keyof typeof rates.areas];

        for (const plan of ['highOption', 'standardOption'] as Plan[]) {
            for (const coverage of ['selfOnly', 'selfAndOne', 'family'] as Coverage[]) {
                await test.step(`${content.recommendation[plan]} ${coverageLabel[coverage]}`, async () => {
                    // aboutYouPageMember already started the first flow; every later combo starts over.
                    // The site saves answers in browser storage and resumes them, so wipe it first.
                    if (!(await aboutYouPageMember.rdoFederalEmployee.isVisible())) {
                        await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
                        await page.context().clearCookies();
                        await welcomePage.__init__();
                        await welcomePage.navigateToNextPage(true);
                    }

                    await aboutYouPageMember.answerAsFederalEmployee(location.zip, coverage);
                    await aboutYouPageMember.clickNext();

                    await futureNeedsPage.selectNoneOfTheAbove();
                    await futureNeedsPage.clickNext();

                    if (plan === 'highOption') await dentalCostsPage.selectRadio(dentalCostsPage.rdoHigherPremiumUnlimited);
                    else await dentalCostsPage.selectRadio(dentalCostsPage.rdoLowerPremiumAnnualMax);
                    await dentalCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
                    await dentalCostsPage.selectFlexibilityToSeeOutOfNetworkDentist(1);
                    await dentalCostsPage.clickNext();

                    await orthodonticsPage.selectRadio(orthodonticsPage.rdoLowerLifetimeMax);
                    await orthodonticsPage.clickNext();

                    await expect(resultsPage.txtRecommendedPlanHeading, 'Flow should land on the plan under test.').toContainText(content.recommendation[plan]);
                    const shown = await resultsPage.getPremiumOverview();
                    expect.soft(shown.year, 'Premium year').toBe(rates.year);
                    expect.soft(shown.coverage, 'Coverage label').toBe(coverageLabel[coverage]);
                    expect.soft(shown.biweekly, 'Bi-weekly premium').toBe(areaRates[plan][coverage]);
                });
            }
        }
    });
}
