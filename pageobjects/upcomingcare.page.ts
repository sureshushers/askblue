import { type Page, type Locator } from "@playwright/test";
import content from "../test-data/content.json"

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
        this.rdoSeeingSpecialist = page.getByRole('radio', { name: content.upcomingCare.seeingSpecialist });
        this.rdoUpcomingProcedure = page.getByRole('radio', { name: content.upcomingCare.upcomingProcedure });
        // Two variants exist ("in the next year." vs "...and plan on using Assisted
        // Reproductive Technology"); the plain substring matches both, so pin the exact text.
        this.rdoGivingBirth = page.getByRole('radio', { name: content.upcomingCare.givingBirth });
        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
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
