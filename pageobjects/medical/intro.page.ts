import {expect, type Locator, type Page} from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/medical.content.json"

import { WelcomePage } from "./welcome.page";

export class IntroPage extends BasePage {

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


    constructor(page: Page) {
        super(page);
        this.btnLetsGetStarted = page.getByRole('button', { name: content.intro.letsGetStarted })

        this.txtHeadLineMember = page.getByRole('heading', { name: content.intro.member.headline });

        this.txtThankYouTextMember = page.getByText(content.intro.member.thankYou);
        this.txtInstructionMember = page.getByText(content.intro.member.instruction);
        this.txtConfidentialMessage = page.getByText(content.intro.confidentialMessage)
        //Non Member texts
        this.txtHeadLineNonMember = page.getByRole('heading', { name: content.intro.nonMember.heroHeader });
        this.txtThankYouTextNonMember = page.getByText(content.intro.nonMember.thankYou);
        this.txtInstructionNonMember = page.getByText(content.intro.nonMember.instruction);
        this.lnkFEPVideo = page.getByRole('button', { name: content.intro.fepVideoLink }).locator('a')

        this.txtHeroHeader = this.page.locator(`.hero-header`)

    }


    async assertLetsGetStarted(){
        await expect.soft(this.btnLetsGetStarted, `Lets Get Started button should be displayed and have correct verbiage.`).toHaveText(content.intro.letsGetStarted);
    }

    async assertCurrentMemberVerbiage(){
        await expect.soft(this.txtHeadLineMember, `Right plan question should be displayed with correct verbiage for FEP Members with right verbiage..'`).toHaveText(content.intro.member.headline)
        await expect.soft(this.txtThankYouTextMember, `Thank you message should be displayed with correct verbiage for FEP Members with right verbiage..'`).toHaveText(content.intro.member.thankYou)
        await expect.soft(this.txtInstructionMember, `Instruction text should be displayed with correct verbiage for FEP Members with right verbiage..'`).toHaveText(content.intro.member.instruction)
    }

    async assertNonMemberVerbiage(){
        await expect.soft(this.txtHeroHeader, `Discover message should be displayed for Non Members.`).toHaveText(content.intro.nonMember.heroHeader)
        await expect.soft(this.txtThankYouTextNonMember, `Choose right health care message should be displayed for Non Members with right verbiage.`).toHaveText(content.intro.nonMember.thankYou)
        await expect.soft(this.txtInstructionNonMember, `60 years message should be displayed for Non Members with right verbiage..`).toHaveText(content.intro.nonMember.instruction)
    }

    async assertConfidentialMessage(){
        await expect.soft(this.txtConfidentialMessage, `Confidential Message should be displayed with right verbiage.`).toHaveText(content.intro.confidentialMessage)
    }

    async assertFEPVideoLink(){
        await expect.soft(this.lnkFEPVideo, 'FEP 101 Video link should be displyed with right verbiage.').toHaveText(content.intro.fepVideoLink)
    }




    async navigateToNextPage(){
        await this.click(this.btnLetsGetStarted);
    }


}
