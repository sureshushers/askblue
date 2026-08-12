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
    readonly btnNext: Locator;

    constructor(public readonly page: Page) {
        this.page = page;
        this.rdoEnrolledInProgram = page.getByLabel('Are you currently enrolled in').getByRole('radio', { name: 'Yes' });
        // The chronic-condition question folds visit frequency into the "Yes" answer itself
        // (there's no separate frequent-visits question), so pick that variant specifically.
        this.rdoChronicCondition = page.getByLabel('Do you have a chronic').getByRole('radio', { name: 'Yes, my condition requires frequent visits with my healthcare providers.' });
        this.btnNext = page.getByRole('button', { name: 'Next' });
    }

    async answerAllYes() {
        await this.rdoEnrolledInProgram.click();
        await this.rdoChronicCondition.click();
    }

    async clickNext() {
        await this.btnNext.click();
    }
}
