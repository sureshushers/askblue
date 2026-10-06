import { test, expect } from "../../fixtures/vision.fixture"
import content from "../../test-data/vision.content.json"
import { pressKey } from "../../pageobjects/base.page"

/**
 * Regression tests for AskBlue Vision defects raised in JIRA (project ASKB).
 * One test per defect; the title starts with the JIRA key and every test is
 * tagged '@Regression' plus its own '@ASKB-<n>' so it can be run on its own:
 *
 *   npx playwright test --project=vision --grep @ASKB-135
 *
 * defects/defect-test-map.csv tracks which defect lives where and why.
 */

const tags = (key: string) => ({ tag: ['@Regression', `@${key}`, '@Vision'] });

test('ASKB-124 "No, I\'m not a Member" starts the non-member experience', tags('ASKB-124'), async ({ welcomePage, page }) => {
    await welcomePage.navigateToNextPage(false);
    await expect(page, 'Non-members must land on the non-member flow, not ?type=member.').toHaveURL(/type=non-member/);
});

test('ASKB-126 Good News medical box does not call a USPS user an FEHB enrollee', tags('ASKB-126'), async ({
    aboutYouPageMember, futureNeedsPage, framesAndLensesPage, contactLensesPage, visionCostsPage, resultsPage,
}) => {
    await aboutYouPageMember.selectRadio(aboutYouPageMember.rdoUspsEmployee);
    await aboutYouPageMember.selectRadio(aboutYouPageMember.rdoSelfOnly);
    await aboutYouPageMember.clickNext();
    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoFramesLowerPremiumLowerAllowance);
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoSpecialtyLensHigherCopaysLowerPremium);
    await framesAndLensesPage.clickNext();
    await contactLensesPage.selectRadio(contactLensesPage.rdoLowerAllowanceLowerPremium);
    await contactLensesPage.selectRadio(contactLensesPage.rdoNoCoverageLowerPremium);
    await contactLensesPage.clickNext();
    await visionCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await visionCostsPage.clickNext();

    await expect(resultsPage.goodNewsBox('Medical').first(), 'Postal users are in PSHB, not FEHB.').not.toContainText(/FEHB|Federal Employees Health Benefits/);
});

test('ASKB-133 Future Needs checkboxes toggle with the Space bar', tags('ASKB-133'), async ({ aboutYouPageMember, futureNeedsPage, page }) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
    await aboutYouPageMember.clickNext();

    await futureNeedsPage.chkContactLenses.focus();
    await pressKey(page, 'Space');
    await expect(futureNeedsPage.chkContactLenses, 'Space should check the focused option.').toBeChecked();
    await pressKey(page, 'Space');
    await expect(futureNeedsPage.chkContactLenses, 'Space again should uncheck it.').not.toBeChecked();
});

test('ASKB-135 Choosing "None of the above" while editing About You locks every later step', tags('ASKB-135'), async ({
    aboutYouPageMember, futureNeedsPage, framesAndLensesPage, contactLensesPage, visionCostsPage, resultsPage, progressBar,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
    await aboutYouPageMember.clickNext();
    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoFramesLowerPremiumLowerAllowance);
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoSpecialtyLensHigherCopaysLowerPremium);
    await framesAndLensesPage.clickNext();
    await contactLensesPage.selectRadio(contactLensesPage.rdoLowerAllowanceLowerPremium);
    await contactLensesPage.selectRadio(contactLensesPage.rdoNoCoverageLowerPremium);
    await contactLensesPage.clickNext();
    await visionCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await visionCostsPage.clickNext();
    await expect(resultsPage.txtRecommendedPlanHeading).toBeVisible();

    await resultsPage.click(resultsPage.editLink('About You'));
    await aboutYouPageMember.selectRadio(aboutYouPageMember.rdoNoneOfTheAbove);

    for (const step of ['Future Needs', 'Frames & Lenses', 'Contact Lenses', 'Vision Costs', 'Recommendation']) {
        await progressBar.assertStepDisabled(step);
    }
    await expect(aboutYouPageMember.btnNext, 'No way forward for an ineligible user.').toBeHidden();
});

test('ASKB-138 Good News boxes describe their own product and the CTA reads "Find a Medical Plan"', tags('ASKB-138'), async ({
    aboutYouPageMember, futureNeedsPage, framesAndLensesPage, contactLensesPage, visionCostsPage, resultsPage,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
    await aboutYouPageMember.clickNext();
    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoFramesLowerPremiumLowerAllowance);
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoSpecialtyLensHigherCopaysLowerPremium);
    await framesAndLensesPage.clickNext();
    await contactLensesPage.selectRadio(contactLensesPage.rdoLowerAllowanceLowerPremium);
    await contactLensesPage.selectRadio(contactLensesPage.rdoNoCoverageLowerPremium);
    await contactLensesPage.clickNext();
    await visionCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await visionCostsPage.clickNext();

    // "Federal Employees Dental and Vision Insurance Program" is the FEDVIP name, so drop it before looking for stray vision copy.
    await expect(resultsPage.goodNewsBox('Dental'), 'Dental box copy should be found.').toHaveCount(2);
    await expect(resultsPage.goodNewsBox('Medical'), 'Medical box copy should be found.').toHaveCount(2);
    const strayVision = async (box: ReturnType<typeof resultsPage.goodNewsBox>) =>
        (await box.allInnerTexts()).join(' ').replace(/Dental and Vision Insurance Program/g, '');
    expect(await strayVision(resultsPage.goodNewsBox('Dental')), 'Dental box should not carry vision copy.').not.toMatch(/vision/i);
    expect(await strayVision(resultsPage.goodNewsBox('Medical')), 'Medical box should not carry vision copy.').not.toMatch(/vision/i);
    await expect(resultsPage.lnkFindAMedicalPlan, 'CTA text must be spelled correctly.').toHaveText('Find a Medical Plan');
});

test('ASKB-145 Vision Costs "5" on the higher-premium scale keeps Standard Option', tags('ASKB-145'), async ({
    aboutYouPageMember, futureNeedsPage, framesAndLensesPage, contactLensesPage, visionCostsPage, resultsPage,
}) => {
    // Raised as High Option on a 5; retested as a tester error. High Option is for 6 or 7 only.
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
    await aboutYouPageMember.clickNext();
    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoFramesLowerPremiumLowerAllowance);
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoSpecialtyLensHigherCopaysLowerPremium);
    await framesAndLensesPage.clickNext();
    await contactLensesPage.selectRadio(contactLensesPage.rdoLowerAllowanceLowerPremium);
    await contactLensesPage.selectRadio(contactLensesPage.rdoNoCoverageLowerPremium);
    await contactLensesPage.clickNext();
    await visionCostsPage.selectHigherPremiumForUnexpectedNeeds(5);
    await visionCostsPage.clickNext();

    await expect(resultsPage.txtRecommendedPlanHeading).toHaveText(content.recommendation.standardOption);
});

test('ASKB-146 Editing About You keeps answered steps reachable until an answer changes', tags('ASKB-146'), async ({
    aboutYouPageMember, futureNeedsPage, framesAndLensesPage, contactLensesPage, visionCostsPage, resultsPage, progressBar,
}) => {
    // Resolved as working-as-designed: steps grey out only once an answer is changed,
    // not merely by opening About You from the Summary's Edit link.
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
    await aboutYouPageMember.clickNext();
    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoFramesLowerPremiumLowerAllowance);
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoSpecialtyLensHigherCopaysLowerPremium);
    await framesAndLensesPage.clickNext();
    await contactLensesPage.selectRadio(contactLensesPage.rdoLowerAllowanceLowerPremium);
    await contactLensesPage.selectRadio(contactLensesPage.rdoNoCoverageLowerPremium);
    await contactLensesPage.clickNext();
    await visionCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await visionCostsPage.clickNext();

    await resultsPage.click(resultsPage.editLink('About You'));
    await progressBar.assertStepEnabled('Future Needs');
    await progressBar.assertStepEnabled('Recommendation');

    await aboutYouPageMember.selectRadio(aboutYouPageMember.rdoNoneOfTheAbove);
    await progressBar.assertStepDisabled('Future Needs');
    await progressBar.assertStepDisabled('Recommendation');
});
