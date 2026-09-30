import { test } from "../../fixtures/medical.fixture"
import content from "../../test-data/medical.content.json"

/**
 * AskBlue Medical recommendation logic (per the plan-finder logic document):
 *
 *   Baseline (no triggers met) recommends FEP Blue Basic®. It's upgraded to
 *   FEP Blue Standard® if ANY of:
 *     1. Takes specialty drugs
 *     2. Has a chronic condition requiring frequent provider visits
 *     3. Prefers brand-name drugs AND takes specialty drugs
 *     4. Enrolled in/planning Medicare AND has a frequent-visit chronic condition
 *     5. Frequent-visit chronic condition AND takes specialty drugs
 *     6. Giving birth AND prefers predictable costs/no deductible
 *     7. Frequent-visit chronic condition, even when every other answer (visits,
 *        surgery, giving birth, specialty drugs) is "No" and budget preference
 *        is "lowest premium" - confirms the chronic-condition trigger outranks
 *        every downgrade signal
 *
 *   It's downgraded to FEP Blue Focus® only when NOT enrolled in/planning
 *   Medicare, every other need is "No", and budget preference is "lowest
 *   premium" - otherwise that same "lowest premium" combination with Medicare
 *   enrollment stays at FEP Blue Basic®.
 *
 *   Basic-tier triggers verified below:
 *     8. Has an upcoming surgery/hospital stay
 *     9. Giving birth AND prefers lowest premium
 *     10. Prefers brand-name drugs (without also taking specialty drugs)
 *     11. Enrolled in/planning Medicare, every other need is "No", and budget
 *         preference is "lowest premium" (stays Basic instead of dropping to Focus)
 *
 * Each test below isolates exactly the trigger(s) named in its title and keeps
 * every other answer at its non-triggering baseline: not enrolled in Medicare,
 * no chronic condition, no frequent visits, no upcoming surgery, not giving
 * birth, generic drugs, no specialty drugs, and "predictable costs/no
 * deductible" for budget preference.
 *
 * NOTE on budget preference, confirmed against the live site (not just the
 * chart): "flexibility to see both in- and out-of-network providers" is
 * itself a standalone Standard-tier trigger, and "predictable costs/no
 * deductible" combined with giving birth is ALSO a Standard-tier trigger
 * (chart row: N=Yes AND Q=Predictable -> Standard) - so "giving birth" can't
 * be isolated as a bare Basic-tier trigger the way surgery/brand-name-drugs
 * can; the only budget answer that produces Basic for giving birth is
 * "lowest premium", which is what test 9 exercises. "Predictable costs/no
 * deductible" is otherwise the only budget answer that doesn't independently
 * move the recommendation off baseline, so it's used as the neutral choice
 * everywhere else below.
 */

test('Recommendation Flow - Basic, no triggers met', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.basicOption);
});

test('Recommendation Flow - Standard, takes specialty drugs', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsYes();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);
});

test('Recommendation Flow - Standard, chronic condition with frequent provider visits', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionFrequent();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);
});

test('Recommendation Flow - Standard, brand-name drug preference with specialty drugs', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectBrandNameDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsYes();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);
});

test('Recommendation Flow - Standard, enrolled in Medicare with frequent-visit chronic condition', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareYes();
    await healthNeedsPage.selectChronicConditionFrequent();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);
});

test('Recommendation Flow - Standard, frequent-visit chronic condition with specialty drugs', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionFrequent();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsYes();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);
});

test('Recommendation Flow - Standard, giving birth with predictable-costs/no-deductible preference', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthYes();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);
});

test('Recommendation Flow - Standard, frequent-visit chronic condition outranks lowest-premium downgrade', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionFrequent();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectLowestPremiums();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);
});

test('Recommendation Flow - Basic, upcoming surgery or hospital stay', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureYes();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.basicOption);
});

test('Recommendation Flow - Basic, giving birth with lowest-premium preference', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthYes();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectLowestPremiums();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.basicOption);
});

test('Recommendation Flow - Basic, brand-name drug preference without specialty drugs', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectBrandNameDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.basicOption);
});

test('Recommendation Flow - Basic, enrolled in Medicare with lowest-premium preference stays Basic', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareYes();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectLowestPremiums();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.basicOption);
});

test('Recommendation Flow - Focus, not on Medicare with no needs and lowest-premium preference', { tag: '@RecommendationFlow' }, async ({
    aboutyouPageMember,
    healthNeedsPage,
    upcomingCarePage,
    medicationNeedsPage,
    providerPreferencesPage,
    resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectLowestPremiums();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.focusOption);
});
