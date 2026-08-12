import { test } from "../fixtures/askblue.fixture"

/**
 * End-to-end recommendation flow for a Blue Standard member: DoD employee,
 * self-only coverage, answering "yes" to the health-needs/upcoming-care
 * questions, wanting brand-name/specialty drug access, and flexibility to
 * see providers. Expects a "FEP Blue Standard®" recommendation.
 *
 * Refactored from a raw Codegen recording into page objects/fixtures to
 * match the rest of the suite. The new page objects (HealthNeeds,
 * UpcomingCare, MedicationNeeds, ProviderPreferences, Results) only carry
 * the locators verified by the original recording - verbiage assertions for
 * those pages still need to be added once confirmed against the live site.
 */
test('Recommendation Flow - Blue Standard, DoD employee, self-only', { tag: '@RecommendationFlow' }, async ({
  aboutyouPageMember,
  healthNeedsPage,
  upcomingCarePage,
  medicationNeedsPage,
  providerPreferencesPage,
  resultsPage,
}) => {

  await aboutyouPageMember;
  await aboutyouPageMember.rdoFederalEmployeesHealth.click();
  await aboutyouPageMember.rdoEmployed.click();
  await aboutyouPageMember.rdoDepartmentOfDefense.click();
  await aboutyouPageMember.rdoSelfOnly.click();
  await aboutyouPageMember.clickNext();

  await healthNeedsPage.answerAllYes();
  await healthNeedsPage.clickNext();

  await upcomingCarePage.answerAllYes();
  await upcomingCarePage.clickNext();

  await medicationNeedsPage.answerBrandNameAndSpecialty();
  await medicationNeedsPage.clickNext();

  await providerPreferencesPage.selectFlexibilityToSeeProviders();
  await providerPreferencesPage.clickNext();

  await resultsPage.assertRecommendedPlan('FEP Blue Standard®');
});
