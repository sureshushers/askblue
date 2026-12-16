import { test } from "../../fixtures/medical.fixture"
import content from "../../test-data/medical.content.json"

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
