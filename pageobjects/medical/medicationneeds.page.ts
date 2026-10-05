import { type Page, type Locator, expect } from "@playwright/test";
import content from "../../test-data/medical.content.json"

/**
 * Medication Needs page (nav tab: "Prescriptions") - follows the Upcoming
 * Care page in the recommendation flow.
 */
export class MedicationNeedsPage {

    readonly txtHeader: Locator;

    readonly txtDrugPreferenceQuestion: Locator;
    readonly rdoBrandNameDrugs: Locator;
    readonly rdoGenericDrugs: Locator;

    readonly txtSpecialtyDrugsQuestion: Locator;
    readonly rdoSpecialtyDrugs: Locator;
    readonly rdoSpecialtyDrugsNo: Locator;

    readonly txtGlossaryHeading: Locator;

    readonly btnNext: Locator;

    constructor(public readonly page: Page) {
        this.txtHeader = page.getByText(content.medicationNeeds.header);

        this.txtDrugPreferenceQuestion = page.getByText(content.medicationNeeds.drugPreferenceQuestion);
        this.rdoBrandNameDrugs = page.getByRole('radio', { name: content.medicationNeeds.brandNameDrugs });
        // Self+1/Family coverage switches "I prefer" to "We prefer" and rewords the specialty answers.
        this.rdoGenericDrugs = page.getByRole('radio', { name: /prefer to use generic drugs/ });

        this.txtSpecialtyDrugsQuestion = page.getByText(content.medicationNeeds.specialtyDrugsQuestion);
        this.rdoSpecialtyDrugs = page.getByRole('radiogroup', { name: /specialty drugs/ }).getByRole('radio').first();
        this.rdoSpecialtyDrugsNo = page.getByRole('radiogroup', { name: /specialty drugs/ }).getByRole('radio').last();

        this.txtGlossaryHeading = page.getByRole('heading', { name: content.medicationNeeds.glossary.heading });

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async answerBrandNameAndSpecialty() {
        await this.rdoBrandNameDrugs.click();
        await this.rdoSpecialtyDrugs.click();
    }

    async selectBrandNameDrugs() {
        await this.rdoBrandNameDrugs.click();
    }

    async selectGenericDrugs() {
        await this.rdoGenericDrugs.click();
    }

    async selectSpecialtyDrugsYes() {
        await this.rdoSpecialtyDrugs.click();
    }

    async selectSpecialtyDrugsNo() {
        await this.rdoSpecialtyDrugsNo.click();
    }

    async clickNext() {
        await this.btnNext.click();
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Prescriptions header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtDrugPreferenceQuestion, 'Drug preference question text check').toBeVisible();
        await expect.soft(this.rdoBrandNameDrugs, 'Brand-name drugs radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoGenericDrugs, 'Generic drugs radio should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtSpecialtyDrugsQuestion, 'Specialty drugs question text check').toBeVisible();
        await expect.soft(this.rdoSpecialtyDrugs, '"Yes, specialty drugs" radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoSpecialtyDrugsNo, '"No specialty drugs" radio should be visible and enabled.').toBeVisible();
    }

    async assertGlossarySection() {
        await expect.soft(this.txtGlossaryHeading, 'Glossary heading should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.medicationNeeds.glossary.genericDrugs), 'Generic Drugs glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.medicationNeeds.glossary.brandNameDrugs), 'Brand Name Drugs glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.medicationNeeds.glossary.specialtyDrugs), 'Specialty Drugs glossary entry should be visible.').toBeVisible();
    }
}
