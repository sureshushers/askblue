import { test, expect } from "../../fixtures/dental.fixture"
import content from "../../test-data/dental.content.json"
import rates from "../../test-data/dental.rates.json"
import { WelcomePage } from "../../pageobjects/dental/welcome.page"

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
