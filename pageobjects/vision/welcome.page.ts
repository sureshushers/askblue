import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/vision.content.json";

export class WelcomePage extends BasePage {

    readonly btnYesImAMember: Locator;
    readonly btnNoImNotAMember: Locator;
    readonly btnGetStarted: Locator;
    readonly txtHeroHeader: Locator;
    readonly txtSecondaryHeader: Locator;
    readonly txtMemberQuestion: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeroHeader = page.getByRole('heading', { name: content.welcome.heroHeader });
        this.txtSecondaryHeader = page.getByText(content.welcome.secondaryHeader);
        this.txtMemberQuestion = page.getByText(content.welcome.memberQuestion);
        this.btnYesImAMember = page.getByRole('button', { name: content.welcome.planButtons.member });
        this.btnNoImNotAMember = page.getByRole('button', { name: content.welcome.planButtons.notAMember });
        this.btnGetStarted = page.getByRole('button', { name: content.welcome.getStartedButton });
    }

    async assertHeroHeader() {
        await expect.soft(this.txtHeroHeader, 'Welcome hero header should be visible.').toBeVisible();
        await expect.soft(this.txtSecondaryHeader, 'Welcome secondary header should be visible.').toBeVisible();
    }

    async assertUserControls() {
        await expect.soft(this.txtMemberQuestion, 'Member question text should be visible.').toBeVisible();
        await expect.soft(this.btnYesImAMember, '"Yes, I\'m a Member" button should be visible and enabled.').toBeVisible();
        await expect.soft(this.btnYesImAMember, '"Yes, I\'m a Member" button should be enabled.').toBeEnabled();
        await expect.soft(this.btnNoImNotAMember, '"No, I\'m not a Member" button should be visible and enabled.').toBeVisible();
        await expect.soft(this.btnNoImNotAMember, '"No, I\'m not a Member" button should be enabled.').toBeEnabled();
    }

    async __init__() {
        await this.page.goto('', { waitUntil: "domcontentloaded" });
    }

    async selectMemberStatus(isMember: boolean) {
        if (isMember) {
            await this.click(this.btnYesImAMember);
        } else {
            await this.click(this.btnNoImNotAMember);
        }
    }

    async navigateToNextPage(isMember: boolean) {
        await this.selectMemberStatus(isMember);
        await this.click(this.btnGetStarted);
    }
}
