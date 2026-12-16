import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/dental.content.json";

export class IntroPage extends BasePage {

    readonly txtHeroHeader: Locator;
    readonly txtThankYouMember: Locator;
    readonly txtThankYouNonMember: Locator;
    readonly txtConfidentialMessage: Locator;
    readonly btnGetStarted: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeroHeader = page.getByRole('heading', { name: content.welcome.heroHeader });
        this.txtThankYouMember = page.getByText(content.intro.member.thankYou);
        this.txtThankYouNonMember = page.getByText(content.intro.nonMember.thankYou);
        this.txtConfidentialMessage = page.getByText(content.intro.confidentialMessage);
        this.btnGetStarted = page.getByRole('button', { name: content.welcome.getStartedButton });
    }

    async assertMemberVerbiage() {
        await expect.soft(this.txtHeroHeader, 'Intro hero header should be visible.').toBeVisible();
        await expect.soft(this.txtThankYouMember, 'Member thank-you message should be visible.').toBeVisible();
    }

    async assertNonMemberVerbiage() {
        await expect.soft(this.txtHeroHeader, 'Intro hero header should be visible.').toBeVisible();
        await expect.soft(this.txtThankYouNonMember, 'Non-member thank-you message should be visible.').toBeVisible();
    }

    async assertConfidentialMessage() {
        await expect.soft(this.txtConfidentialMessage, 'Confidential message should be visible.').toBeVisible();
    }

    async clickGetStarted() {
        await this.click(this.btnGetStarted);
    }
}
