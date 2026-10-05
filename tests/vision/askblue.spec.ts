import { test } from "../../fixtures/vision.fixture"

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
  await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
  await aboutYouPageMember.clickNext();

  await futureNeedsPage.assertHeader();
  await futureNeedsPage.assertQuestionsSection();
  await futureNeedsPage.assertGlossarySection();
});

test('Frames & Lenses Page - Questions & Glossary Validation.', { tag: '@FramesAndLensesPageQuestionsSection' }, async ({ aboutYouPageMember, futureNeedsPage, framesAndLensesPage }) => {
  await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
  await aboutYouPageMember.clickNext();

  await futureNeedsPage.selectNoneOfTheAbove();
  await futureNeedsPage.clickNext();

  await framesAndLensesPage.assertHeader();
  await framesAndLensesPage.assertQuestionsSection();
  await framesAndLensesPage.assertGlossarySection();
});

test('Contact Lenses Page - Questions & Glossary Validation.', { tag: '@ContactLensesPageQuestionsSection' }, async ({
  aboutYouPageMember, futureNeedsPage, framesAndLensesPage, contactLensesPage,
}) => {
  await aboutYouPageMember.answerAsFederalEmployeeSelfOnly();
  await aboutYouPageMember.clickNext();

  await futureNeedsPage.selectNoneOfTheAbove();
  await futureNeedsPage.clickNext();

  await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoFramesLowerPremiumLowerAllowance);
  await framesAndLensesPage.selectRadio(framesAndLensesPage.rdoSpecialtyLensHigherCopaysLowerPremium);
  await framesAndLensesPage.clickNext();

  await contactLensesPage.assertHeader();
  await contactLensesPage.assertQuestionsSection();
  await contactLensesPage.assertGlossarySection();
});

test('Vision Costs Page - Questions & Glossary Validation.', { tag: '@VisionCostsPageQuestionsSection' }, async ({
  aboutYouPageMember, futureNeedsPage, framesAndLensesPage, contactLensesPage, visionCostsPage,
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

  await visionCostsPage.assertHeader();
  await visionCostsPage.assertQuestionsSection();
  await visionCostsPage.assertGlossarySection();
});

test('Recommendation Page - Cross-sell Links Validation.', { tag: '@RecommendationPageLinks' }, async ({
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

  await resultsPage.assertCrossSellLinks();
});
