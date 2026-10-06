import { test, expect } from "../../fixtures/vision.fixture"
import content from "../../test-data/vision.content.json"
import rates from "../../test-data/vision.rates.json"
import { WelcomePage } from "../../pageobjects/vision/welcome.page"

/**
 * Premium shown on the Summary page, checked against test-data/vision.rates.json
 * (2027 Vision Member Ed Booklet) for every plan x coverage (6 combos).
 *
 * Only the recommended plan's bi-weekly premium is shown, so each combo runs its
 * own flow, steered to the plan under test:
 *   High Option     - anticipates specialty contact lenses
 *   Standard Option - no High Option triggers
 * Vision shows no enrollment code, and monthly rates are kept in the data file
 * but aren't displayed by the site.
 */

type Plan = 'highOption' | 'standardOption';
type Coverage = 'selfOnly' | 'selfAndOne' | 'family';

const coverageLabel: Record<Coverage, string> = { selfOnly: 'Self Only', selfAndOne: 'Self + One', family: 'Self & Family' };

test('Premium rates match the published rates', { tag: ['@Rates', '@Vision'] }, async ({
    page, aboutYouPageMember, futureNeedsPage, framesAndLensesPage, contactLensesPage, visionCostsPage, resultsPage,
}) => {
    test.setTimeout(3 * 60_000);
    const welcomePage = new WelcomePage(page);

    for (const plan of ['highOption', 'standardOption'] as Plan[]) {
        for (const coverage of ['selfOnly', 'selfAndOne', 'family'] as Coverage[]) {
            const expected = rates[plan][coverage];
            await test.step(`${content.recommendation[plan]} ${coverageLabel[coverage]}`, async () => {
                // aboutYouPageMember already started the first flow; every later combo starts over.
                // The site saves answers in browser storage and resumes them, so wipe it first.
                if (!(await aboutYouPageMember.rdoFederalEmployee.isVisible())) {
                    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
                    await page.context().clearCookies();
                    await welcomePage.__init__();
                    await welcomePage.navigateToNextPage(true);
                }

                await aboutYouPageMember.selectRadio(aboutYouPageMember.rdoFederalEmployee);
                await aboutYouPageMember.selectRadio({ selfOnly: aboutYouPageMember.rdoSelfOnly, selfAndOne: aboutYouPageMember.rdoSelfAndOne, family: aboutYouPageMember.rdoFamily }[coverage]);
                await aboutYouPageMember.clickNext();

                if (plan === 'highOption') await futureNeedsPage.selectSpecialtyContactLenses();
                else await futureNeedsPage.selectNoneOfTheAbove();
                await futureNeedsPage.clickNext();

                await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoFramesLowerPremiumLowerAllowance);
                await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoSpecialtyLensHigherCopaysLowerPremium);
                await framesAndLensesPage.clickNext();

                await contactLensesPage.selectRadio(contactLensesPage.rdoLowerAllowanceLowerPremium);
                await contactLensesPage.selectRadio(contactLensesPage.rdoNoCoverageLowerPremium);
                await contactLensesPage.clickNext();

                await visionCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
                await visionCostsPage.clickNext();

                await expect(resultsPage.txtRecommendedPlanHeading, 'Flow should land on the plan under test.').toHaveText(content.recommendation[plan]);
                const shown = await resultsPage.getPremiumOverview();
                expect.soft(shown.year, 'Premium year').toBe(rates.year);
                expect.soft(shown.coverage, 'Coverage label').toBe(coverageLabel[coverage]);
                expect.soft(shown.biweekly, 'Bi-weekly premium').toBe(expected.biweekly);
            });
        }
    }
});
