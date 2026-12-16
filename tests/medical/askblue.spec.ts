import {test} from "../../fixtures/medical.fixture"
import { AboutYouSection } from "../../pageobjects/medical/aboutyou.section";

test('Welcome Page Certification',{tag:'@WelcomePage'},async ({welcomePage, footerSection }) => {
  await welcomePage.assertHeroHeader();
  await welcomePage.assertAreYouAMemberQuestionVerbiage();
  await welcomePage.assertUserControls();
  await footerSection.assertFooterSection();
  
});

test('Footer - deep links open the right fepblue.org pages', {tag: '@FooterLinks'}, async ({ welcomePage, footerSection }) => {
  await footerSection.assertDeepLinks();
});

test('Intro Page - Current Member Certification', {tag: '@IntroPage-Member'}, async({ navigateAsMember, introPage, footerSection})=>{

 
  await navigateAsMember;
  await introPage.assertLetsGetStarted();
  
  await introPage.assertCurrentMemberVerbiage();
  await introPage.assertConfidentialMessage();
  await footerSection.assertFooterSection();
 
});

test('Intro Page - Non Member Certification',  {tag: '@IntroPage-NonMember'}, async({navigateAsNonMember, introPage, footerSection})=>{


  await navigateAsNonMember;
  await introPage.assertLetsGetStarted();
  await introPage.assertNonMemberVerbiage();
  await introPage.assertConfidentialMessage();
  await footerSection.assertFooterSection();
  
});

test('AboutYou Page- Header & Footer Validation for an existing member.', {tag: '@AboutYouPageHeader'}, async({aboutyouPageMember, footerSection})=>{
  
  await aboutyouPageMember;
  await aboutyouPageMember.assertEyeBrow();
  await aboutyouPageMember.assertHeroHeader();
  
  await footerSection.assertFooterSection();
  
})

test('AboutYou Page- Questions Validation.', {tag: '@AboutYouPageQuestionsSection'}, async({aboutyouPageMember})=>{
  
  await aboutyouPageMember;
  
  await aboutyouPageMember.assertQuestionSection();
  await aboutyouPageMember.assertGlossarySection();
    
})

test("Progress -New", {tag:"@NonMemberNavigation"},async({aboutyouPageNonMember}) =>{
    await aboutyouPageNonMember;
    await aboutyouPageNonMember.getAllPageDetails()

})

test('Current Needs Page - Questions & Glossary Validation.', { tag: '@CurrentNeedsPageQuestionsSection' }, async ({ aboutyouPageMember, healthNeedsPage }) => {
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoFederalEmployeesHealth);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoEmployed);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoDepartmentOfDefense);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoSelfOnly);
  await aboutyouPageMember.clickNext();

  await healthNeedsPage.assertHeader();
  await healthNeedsPage.assertQuestionsSection();
  await healthNeedsPage.assertGlossarySection();
});

test('Future Needs Page - Questions Validation.', { tag: '@FutureNeedsPageQuestionsSection' }, async ({ aboutyouPageMember, healthNeedsPage, upcomingCarePage }) => {
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoFederalEmployeesHealth);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoEmployed);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoDepartmentOfDefense);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoSelfOnly);
  await aboutyouPageMember.clickNext();

  await healthNeedsPage.answerAllYes();
  await healthNeedsPage.clickNext();

  await upcomingCarePage.assertHeader();
  await upcomingCarePage.assertQuestionsSection();
});

test('Prescriptions Page - Questions & Glossary Validation.', { tag: '@PrescriptionsPageQuestionsSection' }, async ({ aboutyouPageMember, healthNeedsPage, upcomingCarePage, medicationNeedsPage }) => {
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoFederalEmployeesHealth);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoEmployed);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoDepartmentOfDefense);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoSelfOnly);
  await aboutyouPageMember.clickNext();

  await healthNeedsPage.answerAllYes();
  await healthNeedsPage.clickNext();

  await upcomingCarePage.answerAllYes();
  await upcomingCarePage.clickNext();

  await medicationNeedsPage.assertHeader();
  await medicationNeedsPage.assertQuestionsSection();
  await medicationNeedsPage.assertGlossarySection();
});

test('Budget Page - Questions & Glossary Validation.', { tag: '@BudgetPageQuestionsSection' }, async ({ aboutyouPageMember, healthNeedsPage, upcomingCarePage, medicationNeedsPage, providerPreferencesPage }) => {
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoFederalEmployeesHealth);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoEmployed);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoDepartmentOfDefense);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoSelfOnly);
  await aboutyouPageMember.clickNext();

  await healthNeedsPage.answerAllYes();
  await healthNeedsPage.clickNext();

  await upcomingCarePage.answerAllYes();
  await upcomingCarePage.clickNext();

  await medicationNeedsPage.answerBrandNameAndSpecialty();
  await medicationNeedsPage.clickNext();

  await providerPreferencesPage.assertHeader();
  await providerPreferencesPage.assertQuestionsSection();
  await providerPreferencesPage.assertGlossarySection();
});

test('Recommendation Page - Cross-sell Links Validation.', { tag: '@RecommendationPageLinks' }, async ({
  aboutyouPageMember, healthNeedsPage, upcomingCarePage, medicationNeedsPage, providerPreferencesPage, resultsPage,
}) => {
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoFederalEmployeesHealth);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoEmployed);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoDepartmentOfDefense);
  await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoSelfOnly);
  await aboutyouPageMember.clickNext();

  await healthNeedsPage.answerAllYes();
  await healthNeedsPage.clickNext();

  await upcomingCarePage.answerAllYes();
  await upcomingCarePage.clickNext();

  await medicationNeedsPage.answerBrandNameAndSpecialty();
  await medicationNeedsPage.clickNext();

  await providerPreferencesPage.selectFlexibilityToSeeProviders();
  await providerPreferencesPage.clickNext();

  await resultsPage.assertCrossSellLinks();
});

