import { test, expect } from "../../fixtures/vision.fixture"
import content from "../../test-data/vision.content.json"
import { GOOD_NEWS_CASES, expectGoodNews } from "../../utils/goodnews.vision"

/**
 * AskBlue Vision recommendation logic (per the plan-finder logic document):
 *
 *   Everyone starts at Standard Option. It's upgraded to High Option if ANY of:
 *     1. "Specialty contact lenses" or "Specialty lens treatments..." is selected
 *        on Future Needs
 *     2. "A plan with lower copays..." is selected for the specialty-lens-treatment
 *        preference (Frames & Lenses)
 *     3. "A plan with an allowance and discounts..." is selected for the
 *        specialty-contact-lens preference (Contact Lenses)
 *     4. 6 or 7 ("Agree"/"Strongly Agree") on "I would rather pay a higher
 *        premium to cover any unexpected vision needs" (Vision Costs)
 *
 * Each High Option test below isolates exactly ONE trigger and keeps every other
 * answer at its non-triggering baseline, to verify each OR-branch independently
 * rather than only ever exercising them in combination.
 */

test('Recommendation Flow - Standard Option, no High Option triggers met', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    framesAndLensesPage,
    contactLensesPage,
    visionCostsPage,
    resultsPage,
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

    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);
});

test('Recommendation Flow - High Option, anticipates specialty contact lenses', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    framesAndLensesPage,
    contactLensesPage,
    visionCostsPage,
    resultsPage,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
    await aboutYouPageMember.clickNext();

    await futureNeedsPage.selectSpecialtyContactLenses();
    await futureNeedsPage.clickNext();

    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoFramesLowerPremiumLowerAllowance);
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoSpecialtyLensHigherCopaysLowerPremium);
    await framesAndLensesPage.clickNext();

    await contactLensesPage.selectRadio(contactLensesPage.rdoLowerAllowanceLowerPremium);
    await contactLensesPage.selectRadio(contactLensesPage.rdoNoCoverageLowerPremium);
    await contactLensesPage.clickNext();

    await visionCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await visionCostsPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.highOption);
});

test('Recommendation Flow - High Option, prefers lower copays for specialty lens treatments', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    framesAndLensesPage,
    contactLensesPage,
    visionCostsPage,
    resultsPage,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
    await aboutYouPageMember.clickNext();

    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();

    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoFramesLowerPremiumLowerAllowance);
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoSpecialtyLensLowerCopaysHigherPremium);
    await framesAndLensesPage.clickNext();

    await contactLensesPage.selectRadio(contactLensesPage.rdoLowerAllowanceLowerPremium);
    await contactLensesPage.selectRadio(contactLensesPage.rdoNoCoverageLowerPremium);
    await contactLensesPage.clickNext();

    await visionCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await visionCostsPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.highOption);
});

test('Recommendation Flow - High Option, prefers allowance and discounts for specialty contact lenses', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    framesAndLensesPage,
    contactLensesPage,
    visionCostsPage,
    resultsPage,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
    await aboutYouPageMember.clickNext();

    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();

    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoFramesLowerPremiumLowerAllowance);
    await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoSpecialtyLensHigherCopaysLowerPremium);
    await framesAndLensesPage.clickNext();

    await contactLensesPage.selectRadio(contactLensesPage.rdoLowerAllowanceLowerPremium);
    await contactLensesPage.selectRadio(contactLensesPage.rdoAllowanceAndDiscountsHigherPremium);
    await contactLensesPage.clickNext();

    await visionCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await visionCostsPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.highOption);
});

test('Recommendation Flow - High Option, strongly agrees on paying more for unexpected needs', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    framesAndLensesPage,
    contactLensesPage,
    visionCostsPage,
    resultsPage,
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

    await visionCostsPage.selectHigherPremiumForUnexpectedNeeds(7);
    await visionCostsPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.highOption);
});

// "Good News!" eligibility (cases and checks in utils/goodnews.vision.ts, also run by the baseline suite).
for (const { member, radio, offersDental, title } of GOOD_NEWS_CASES) {
    test(`Good News - ${member} ${title}`, { tag: '@Eligibility' }, async ({
        aboutYouPageMember, futureNeedsPage, framesAndLensesPage, contactLensesPage, visionCostsPage, resultsPage,
    }) => {
        await aboutYouPageMember.selectRadio(aboutYouPageMember[radio]);
        await aboutYouPageMember.selectRadio(aboutYouPageMember.rdoFamily);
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

        await expectGoodNews(resultsPage, offersDental);
        if (offersDental) await expect(resultsPage.lnkFindADentalPlan, 'Button should go to the Dental plan finder.').toHaveAttribute('href', /bcbsfepdental\.com/);
    });
}
