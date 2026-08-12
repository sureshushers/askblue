import { type Page, type Locator } from "@playwright/test";

/**
 * Upcoming Care page - follows the Health Needs page in the recommendation flow.
 * Locators below are carried over verbatim from the original Codegen recording
 * (tests/logic.spec.ts) against the live site. Verbiage assertions still need
 * to be added once confirmed against the live/staging site.
 */
export class UpcomingCarePage {

    readonly rdoSeeingSpecialist: Locator;
    readonly rdoUpcomingProcedure: Locator;
    readonly rdoGivingBirth: Locator;
    readonly btnNext: Locator;

    constructor(public readonly page: Page) {
        this.page = page;
        this.rdoSeeingSpecialist = page.getByRole('radio', { name: 'Yes, I plan on seeing a' });
        this.rdoUpcomingProcedure = page.getByRole('radio', { name: 'Yes, I have an upcoming' });
        this.rdoGivingBirth = page.getByRole('radio', { name: 'Yes, I plan on giving birth' });
        this.btnNext = page.getByRole('button', { name: 'Next' });
    }

    async answerAllYes() {
        await this.rdoSeeingSpecialist.click();
        await this.rdoUpcomingProcedure.click();
        await this.rdoGivingBirth.click();
    }

    async clickNext() {
        await this.btnNext.click();
    }
}
