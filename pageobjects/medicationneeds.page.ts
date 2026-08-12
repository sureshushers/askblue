import { type Page, type Locator } from "@playwright/test";
import content from "../test-data/content.json"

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
        this.rdoBrandNameDrugs = page.getByRole('radio', { name: content.medicationNeeds.brandNameDrugs });
        this.rdoSpecialtyDrugs = page.getByRole('radio', { name: content.medicationNeeds.specialtyDrugs });
        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async answerBrandNameAndSpecialty() {
        await this.rdoBrandNameDrugs.click();
        await this.rdoSpecialtyDrugs.click();
    }

    async clickNext() {
        await this.btnNext.click();
    }
}
