import { test, expect } from "../../fixtures/dental.fixture"

/**
 * Regression tests for AskBlue Dental defects raised in JIRA (project ASKB).
 * One test per defect; the title starts with the JIRA key and every test is
 * tagged '@Regression' plus its own '@ASKB-<n>' so it can be run on its own:
 *
 *   npx playwright test --project=dental --grep @ASKB-164
 *
 * defects/defect-test-map.csv tracks which defect lives where and why.
 */

const ZIP_CODE = '22202';
const tags = (key: string) => ({ tag: ['@Regression', `@${key}`, '@Dental'] });

test('ASKB-164 Choosing "None of the above" in About You greys out the filled-in steps', tags('ASKB-164'), async ({
    aboutYouPageMember, futureNeedsPage, dentalCostsPage, progressBar,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
    await aboutYouPageMember.clickNext();
    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();
    await dentalCostsPage.selectRadio(dentalCostsPage.rdoLowerPremiumAnnualMax);
    await dentalCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await dentalCostsPage.selectFlexibilityToSeeOutOfNetworkDentist(1);

    await progressBar.goTo('About You');
    await aboutYouPageMember.selectRadio(aboutYouPageMember.rdoNoneOfTheAbove);

    await progressBar.assertStepDisabled('Future Needs');
    await progressBar.assertStepDisabled('Dental Costs');
    await expect(aboutYouPageMember.btnNext).toBeHidden();
});

test('ASKB-170 "Your Responses" tells the user to click the Edit link, not an Edit button', tags('ASKB-170'), async ({
    aboutYouPageMember, futureNeedsPage, dentalCostsPage, orthodonticsPage, resultsPage, page,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
    await aboutYouPageMember.clickNext();
    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();
    await dentalCostsPage.selectRadio(dentalCostsPage.rdoLowerPremiumAnnualMax);
    await dentalCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await dentalCostsPage.selectFlexibilityToSeeOutOfNetworkDentist(1);
    await dentalCostsPage.clickNext();
    await orthodonticsPage.selectRadio(orthodonticsPage.rdoLowerLifetimeMax);
    await orthodonticsPage.clickNext();

    await expect(page.getByText("click the 'Edit' link next to the section you want to change")).toBeVisible();
    await expect(page.getByText("click the 'Edit' button")).toHaveCount(0);
    await expect(resultsPage.editLink('About You'), 'Edit controls are links.').toBeVisible();
});
