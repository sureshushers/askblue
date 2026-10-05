import { test } from "../../fixtures/dental.fixture"

const ZIP_CODE = '22202';

test('Welcome Page Certification', { tag: '@WelcomePage' }, async ({ welcomePage, footerSection }) => {
  await welcomePage.assertHeroHeader();
  await welcomePage.assertUserControls();
  await footerSection.assertFooterSection();
});

test('Intro Page - Current Member Certification', { tag: '@IntroPage-Member' }, async ({ introPageMember }) => {
  await introPageMember.assertMemberVerbiage();
  await introPageMember.assertConfidentialMessage();
});

test('Intro Page - Non Member Certification', { tag: '@IntroPage-NonMember' }, async ({ introPageNonMember }) => {
  await introPageNonMember.assertNonMemberVerbiage();
  await introPageNonMember.assertConfidentialMessage();
});

test('AboutYou Page - Header, Questions & Footer Validation.', { tag: '@AboutYouPageQuestionsSection' }, async ({ aboutYouPageMember, footerSection }) => {
  await aboutYouPageMember.assertHeader();
  await aboutYouPageMember.assertQuestionsSection();
  await aboutYouPageMember.assertKeepInMindSection();
  await footerSection.assertFooterSection();
});

test('Future Needs Page - Questions & Glossary Validation.', { tag: '@FutureNeedsPageQuestionsSection' }, async ({ aboutYouPageMember, futureNeedsPage }) => {
  await aboutYouPageMember.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
  await aboutYouPageMember.clickNext();

  await futureNeedsPage.assertHeader();
  await futureNeedsPage.assertQuestionsSection();
  await futureNeedsPage.assertGlossarySection();
});

test('Dental Costs Page - Questions, Links & Glossary Validation.', { tag: '@DentalCostsPageQuestionsSection' }, async ({ aboutYouPageMember, futureNeedsPage, dentalCostsPage }) => {
  await aboutYouPageMember.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
  await aboutYouPageMember.clickNext();

  await futureNeedsPage.selectNoneOfTheAbove();
  await futureNeedsPage.clickNext();

  await dentalCostsPage.assertHeader();
  await dentalCostsPage.assertQuestionsSection();
  await dentalCostsPage.assertLinks();
  await dentalCostsPage.assertGlossarySection();
});

test('Orthodontics Page - Questions, Links & Glossary Validation.', { tag: '@OrthodonticsPageQuestionsSection' }, async ({
  aboutYouPageMember, futureNeedsPage, dentalCostsPage, orthodonticsPage,
}) => {
  await aboutYouPageMember.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
  await aboutYouPageMember.clickNext();

  await futureNeedsPage.selectNoneOfTheAbove();
  await futureNeedsPage.clickNext();

  await dentalCostsPage.selectRadio(dentalCostsPage.rdoLowerPremiumAnnualMax);
  await dentalCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
  await dentalCostsPage.selectFlexibilityToSeeOutOfNetworkDentist(1);
  await dentalCostsPage.clickNext();

  await orthodonticsPage.assertHeader();
  await orthodonticsPage.assertQuestionsSection();
  await orthodonticsPage.assertLinks();
  await orthodonticsPage.assertGlossarySection();
});

test('Recommendation Page - Cross-sell Links Validation.', { tag: '@RecommendationPageLinks' }, async ({
  aboutYouPageMember, futureNeedsPage, dentalCostsPage, orthodonticsPage, resultsPage,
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

  await resultsPage.assertCrossSellLinks();
});
