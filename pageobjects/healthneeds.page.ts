import { type Page, type Locator } from "@playwright/test";

/**
 * Health Needs page - follows the AboutYou page in the recommendation flow.
 * Locators below are carried over verbatim from the original Codegen recording
 * (tests/logic.spec.ts) against the live site. Verbiage assertions still need
 * to be added once confirmed against the live/staging site.
 */
export class HealthNeedsPage {

    readonly rdoEnrolledInProgram: Locator;
    readonly rdoChronicCondition: Locator;
    readonly rdoFrequentDoctorVisits: Locator;
    readonly btnNext: Locator;

    constructor(public readonly page: Page) {
        this.page = page;
        this.rdoEnrolledInProgram = page.getByLabel('Are you currently enrolled in').getByRole('radio', { name: 'Yes' });
        this.rdoChronicCondition = page.getByLabel('Do you have a chronic').getByRole('radio', { name: 'Yes' });
        this.rdoFrequentDoctorVisits = page.getByRole('radio', { name: 'I often visit my doctor' });
        this.btnNext = page.getByRole('button', { name: 'Next' });
    }

    async answerAllYes() {
        await this.rdoEnrolledInProgram.click();
        await this.rdoChronicCondition.click();
        await this.rdoFrequentDoctorVisits.click();
    }

    async clickNext() {
        await this.btnNext.click();
    }
}
