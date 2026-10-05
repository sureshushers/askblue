import { test } from "../../fixtures/dental.fixture"
import content from "../../test-data/dental.content.json"

/**
 * AskBlue Dental recommendation logic (per the plan-finder logic document):
 *
 *   Everyone starts at Standard Option. It's upgraded to High Option if ANY of:
 *     1. "Periodontal..." or "Root canals..." is selected on Future Needs
 *     2. "A plan with unlimited coverage..." is selected for the dental-plan preference
 *     3. 6 or 7 ("Agree"/"Strongly Agree") on "I would rather pay a higher premium..."
 *     4. 6 or 7 on "I want the flexibility of seeing an out-of-network dentist..."
 *     5. "A plan with lifetime maximum of $3,500..." is selected for orthodontic coverage
 *
 * Each High Option test below isolates exactly ONE trigger and keeps every other
 * answer at its non-triggering baseline, to verify each OR-branch independently
 * rather than only ever exercising them in combination.
 */

const ZIP_CODE = '22202';

test('Recommendation Flow - Standard Option, no High Option triggers met', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    dentalCostsPage,
    orthodonticsPage,
    resultsPage,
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

    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);
});

test('Recommendation Flow - High Option, anticipates periodontal/root canal services', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    dentalCostsPage,
    orthodonticsPage,
    resultsPage,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
    await aboutYouPageMember.clickNext();

    await futureNeedsPage.selectPeriodontalScaling();
    await futureNeedsPage.clickNext();

    await dentalCostsPage.selectRadio(dentalCostsPage.rdoLowerPremiumAnnualMax);
    await dentalCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await dentalCostsPage.selectFlexibilityToSeeOutOfNetworkDentist(1);
    await dentalCostsPage.clickNext();

    await orthodonticsPage.selectRadio(orthodonticsPage.rdoLowerLifetimeMax);
    await orthodonticsPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.highOption);
});

test('Recommendation Flow - High Option, prefers unlimited-coverage dental plan', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    dentalCostsPage,
    orthodonticsPage,
    resultsPage,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
    await aboutYouPageMember.clickNext();

    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();

    await dentalCostsPage.selectRadio(dentalCostsPage.rdoHigherPremiumUnlimited);
    await dentalCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await dentalCostsPage.selectFlexibilityToSeeOutOfNetworkDentist(1);
    await dentalCostsPage.clickNext();

    await orthodonticsPage.selectRadio(orthodonticsPage.rdoLowerLifetimeMax);
    await orthodonticsPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.highOption);
});

test('Recommendation Flow - High Option, strongly agrees on paying more for unexpected needs', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    dentalCostsPage,
    orthodonticsPage,
    resultsPage,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
    await aboutYouPageMember.clickNext();

    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();

    await dentalCostsPage.selectRadio(dentalCostsPage.rdoLowerPremiumAnnualMax);
    await dentalCostsPage.selectHigherPremiumForUnexpectedNeeds(7);
    await dentalCostsPage.selectFlexibilityToSeeOutOfNetworkDentist(1);
    await dentalCostsPage.clickNext();

    await orthodonticsPage.selectRadio(orthodonticsPage.rdoLowerLifetimeMax);
    await orthodonticsPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.highOption);
});

test('Recommendation Flow - High Option, agrees on wanting out-of-network flexibility', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    dentalCostsPage,
    orthodonticsPage,
    resultsPage,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
    await aboutYouPageMember.clickNext();

    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();

    await dentalCostsPage.selectRadio(dentalCostsPage.rdoLowerPremiumAnnualMax);
    await dentalCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await dentalCostsPage.selectFlexibilityToSeeOutOfNetworkDentist(6);
    await dentalCostsPage.clickNext();

    await orthodonticsPage.selectRadio(orthodonticsPage.rdoLowerLifetimeMax);
    await orthodonticsPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.highOption);
});

test('Recommendation Flow - High Option, prefers $3,500 lifetime max orthodontic coverage', { tag: '@RecommendationFlow' }, async ({
    aboutYouPageMember,
    futureNeedsPage,
    dentalCostsPage,
    orthodonticsPage,
    resultsPage,
}) => {
    await aboutYouPageMember.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
    await aboutYouPageMember.clickNext();

    await futureNeedsPage.selectNoneOfTheAbove();
    await futureNeedsPage.clickNext();

    await dentalCostsPage.selectRadio(dentalCostsPage.rdoLowerPremiumAnnualMax);
    await dentalCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
    await dentalCostsPage.selectFlexibilityToSeeOutOfNetworkDentist(1);
    await dentalCostsPage.clickNext();

    await orthodonticsPage.selectRadio(orthodonticsPage.rdoHigherLifetimeMax);
    await orthodonticsPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.highOption);
});
