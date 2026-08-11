import {expect, type Locator, type Page} from "@playwright/test";

import { WelcomePage } from "./welcome.page";

export class IntroPage {

    readonly btnLetsGetStarted;

    readonly txtHeadLineMember;
    readonly txtThankYouTextMember;
    readonly txtInstructionMember;
    
    readonly txtConfidentialMessage;
    readonly lnkFEPVideo;

    //Not a member locators.

    readonly txtHeroHeader;

    readonly txtHeadLineNonMember;
    readonly txtThankYouTextNonMember;
    readonly txtInstructionNonMember;
    readonly txtConfidentialMessageNonMember;


    constructor(public readonly page:Page){

        this.page = page;
        this.btnLetsGetStarted = page.getByRole('button', { name: 'Let\'s Get Started' })
        
        this.txtHeadLineMember = page.getByRole('heading', { name: 'Do you have the right plan' });
        
        this.txtThankYouTextMember = page.getByText('Thank you for being a valued');
        this.txtInstructionMember = page.getByText('By answering a few questions');
        this.txtConfidentialMessage = page.getByText('Your answers will be kept')
        //Non Member texts
        this.txtHeadLineNonMember = page.getByRole('heading', { name: 'Let\'s discover which plan' });
        this.txtThankYouTextNonMember = page.getByText('Choosing the right health');
        this.txtInstructionNonMember = page.getByText('For 60 years, more federal');
        this.lnkFEPVideo = page.getByRole('button', { name: 'Want to learn more? Watch FEP' }).locator('a')

        this.txtHeroHeader = this.page.locator(`.hero-header`)

    }

 
    async assertLetsGetStarted(){
        await expect.soft(this.btnLetsGetStarted, `Lets Get Started button should be displayed and have correct verbiage.`).toHaveText(`Let's Get Started`);
        // await expect.soft(this.btnLetsGetStarted, `Lets Get Started button should be displayed and have correct verbiage.`).toHaveText(`Let's discover which plan option is right for you.`);
    }

    async assertCurrentMemberVerbiage(){
        await expect.soft(this.txtHeadLineMember, `Right plan question should be displayed with correct verbiage for FEP Members with right verbiage..'`).toHaveText(`Do you have the right plan option for your needs?`)
        await expect.soft(this.txtThankYouTextMember, `Thank you message should be displayed with correct verbiage for FEP Members with right verbiage..'`).toHaveText(`Thank you for being a valued Blue Cross and Blue Shield Service Benefit Plan member. Whether your health care needs have changed or you simply want to make sure you're getting the best value for your budget, AskBlue can help.`)
        await expect.soft(this.txtInstructionMember, `Instruction text should be displayed with correct verbiage for FEP Members with right verbiage..'`).toHaveText(`By answering a few questions, you'll get a recommendation on which plan option is right for you. It only takes a few minutes.`)
        // await expect.soft(this.txtConfidentialMessageMember).toHaveText(`Your answers will be kept confidential and will not be used to increase premiums or reduce coverage.`)
    }

    async assertNonMemberVerbiage(){
        await expect.soft(this.txtHeroHeader, `Discover message should be displayed for Non Members.`).toHaveText(`Let's discover which plan option is right for you.`)
        await expect.soft(this.txtThankYouTextNonMember, `Choose right health care message should be displayed for Non Members with right verbiage.`).toHaveText(`Choosing the right health care coverage is important. By answering a few questions, AskBlue will give you a recommendation on which plan option is right for your needs.`)
        await expect.soft(this.txtInstructionNonMember, `60 years message should be displayed for Non Members with right verbiage..`).toHaveText(`For 60 years, more federal employees have relied on the Blue Cross and Blue Shield Service Benefit Plan than any other plan. That's because no one else offers the worldwide coverage, innovative health tools and rewarding incentives that help you live life to the fullest. Now let us do the same for you and your family.`)
        // await expect.soft(this.txtConfidentialMessageNonMember).toHaveText(`Your answers will be kept confidential and will not be used to increase premiums or reduce coverage.`)
    }

    async assertConfidentialMessage(){
        await expect.soft(this.txtConfidentialMessage, `Confidential Message should be displayed with right verbiage.`).toHaveText(`Your answers will be kept confidential and will not be used to increase premiums or reduce coverage.`)
    }

    async assertFEPVideoLink(){
        await expect.soft(this.lnkFEPVideo, 'FEP 101 Video link should be displyed with right verbiage.').toHaveText('Want to learn more? Watch FEP 101.')
    }


    

    async navigateToNextPage(){
        this.btnLetsGetStarted.click();
    }


}