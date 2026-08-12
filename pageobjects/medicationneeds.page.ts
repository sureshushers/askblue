import { type Page, type Locator } from "@playwright/test";

/**
 * Medication Needs page - follows the Upcoming Care page in the recommendation flow.
 * Locators below are carried over verbatim from the original Codegen recording
 * (tests/logic.spec.ts) against the live site. Verbiage assertions still need
 * to be added once confirmed against the live/staging site.
 */
export class MedicationNeedsPage {

    readonly rdoBrandNameDrugs: Locator;
    readonly rdoSpecialtyDrugs: Locator;
    readonly btnNext: Locator;

    constructor(public readonly page: Page) {
        this.page = page;
        this.rdoBrandNameDrugs = page.getByRole('radio', { name: 'I prefer access to brand-name' });
        this.rdoSpecialtyDrugs = page.getByRole('radio', { name: 'Yes, I take specialty drugs.' });
        this.btnNext = page.getByRole('button', { name: 'Next' });
    }

    async answerBrandNameAndSpecialty() {
        await this.rdoBrandNameDrugs.click();
        await this.rdoSpecialtyDrugs.click();
    }

    async clickNext() {
        await this.btnNext.click();
    }
}
