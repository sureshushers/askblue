import {test} from "../fixtures/askblue.fixture"
import { AboutYouSection } from "../pageobjects/aboutyou.section";

test('Welcome Page Certification',{tag:'@WelcomePage'},async ({welcomePage, footerSection }) => {
  // await welcomePage.assertHeaderSection();
  await welcomePage.assertHeroHeader();
  await welcomePage.assertAreYouAMemberQuestionVerbiage();
  await welcomePage.assertUserControls();
  await footerSection.assertFooterSection();
  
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
  
  // await aboutyouPageMember.getAllPageDetails();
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

test("Progress -New", {tag:"@Non member navigation"},async({aboutyouPageNonMember}) =>{
    await aboutyouPageNonMember;
    await aboutyouPageNonMember.getAllPageDetails()
    
})

