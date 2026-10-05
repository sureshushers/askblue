import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/medical.content.json"

/**
 * Health Needs page (nav tab: "Current Needs") - follows the AboutYou page in
 * the recommendation flow.
 */
export class HealthNeedsPage extends BasePage {

    readonly txtHeader: Locator;
    readonly txtEnrolledQuestion: Locator;
    readonly rdoEnrolledInProgram: Locator;
    readonly rdoEnrolledYes: Locator;
    readonly rdoEnrolledNo: Locator;
    readonly rdoEnrolledUnsure: Locator;

    readonly txtChronicQuestion: Locator;
    readonly rdoChronicCondition: Locator;
    readonly rdoChronicFrequentVisits: Locator;
    readonly rdoChronicAsNeeded: Locator;
    readonly rdoChronicNo: Locator;

    readonly txtGlossaryHeading: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByText(content.healthNeeds.header);
        this.txtEnrolledQuestion = page.getByText(content.healthNeeds.enrolledInProgramQuestion);
        // Self+1/Family coverage rewords both questions ("Are you or anyone in your household...",
        // "Do you or does anyone on your plan..."), so scope by the part every variant shares.
        const medicareGroup = page.getByRole('radiogroup', { name: /enroll in Medicare/ });
        const chronicGroup = page.getByRole('radiogroup', { name: /chronic condition/ });
        this.rdoEnrolledInProgram = medicareGroup.getByRole('radio', { name: 'Yes' });
        this.rdoEnrolledYes = this.rdoEnrolledInProgram;
        this.rdoEnrolledNo = medicareGroup.getByRole('radio', { name: content.healthNeeds.enrolledNo });
        this.rdoEnrolledUnsure = medicareGroup.getByRole('radio', { name: content.healthNeeds.enrolledUnsure });

        this.txtChronicQuestion = page.getByText(content.healthNeeds.chronicConditionQuestion);
        // The chronic-condition question folds visit frequency into the "Yes" answer itself
        // (there's no separate frequent-visits question), so pick that variant specifically.
        this.rdoChronicCondition = chronicGroup.getByRole('radio', { name: content.healthNeeds.chronicConditionFrequentVisits });
        this.rdoChronicFrequentVisits = this.rdoChronicCondition;
        this.rdoChronicAsNeeded = chronicGroup.getByRole('radio', { name: content.healthNeeds.chronicConditionAsNeeded });
        this.rdoChronicNo = chronicGroup.getByRole('radio', { name: content.healthNeeds.chronicConditionNo, exact: true });

        this.txtGlossaryHeading = page.getByRole('heading', { name: content.healthNeeds.glossary.heading });

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async answerAllYes() {
        await this.selectRadio(this.rdoEnrolledInProgram);
        await this.selectRadio(this.rdoChronicCondition);
    }

    async selectMedicareYes() {
        await this.selectRadio(this.rdoEnrolledYes);
    }

    async selectMedicareNo() {
        await this.selectRadio(this.rdoEnrolledNo);
    }

    async selectMedicareUnsure() {
        await this.selectRadio(this.rdoEnrolledUnsure);
    }

    async selectChronicConditionFrequent() {
        await this.selectRadio(this.rdoChronicFrequentVisits);
    }

    async selectChronicConditionAsNeeded() {
        await this.selectRadio(this.rdoChronicAsNeeded);
    }

    async selectChronicConditionNo() {
        await this.selectRadio(this.rdoChronicNo);
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Health Needs header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtEnrolledQuestion, 'Medicare enrollment question text check').toBeVisible();
        await expect.soft(this.rdoEnrolledYes, 'Medicare enrollment "Yes" radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoEnrolledNo, 'Medicare enrollment "No" radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoEnrolledUnsure, 'Medicare enrollment "Unsure" radio should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtChronicQuestion, 'Chronic condition question text check').toBeVisible();
        await expect.soft(this.rdoChronicFrequentVisits, 'Chronic condition "frequent visits" radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoChronicAsNeeded, 'Chronic condition "as-needed" radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoChronicNo, 'Chronic condition "No" radio should be visible and enabled.').toBeVisible();
    }

    async assertGlossarySection() {
        await expect.soft(this.txtGlossaryHeading, 'Glossary heading should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.healthNeeds.glossary.medicarePartA), 'Medicare Part A glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.healthNeeds.glossary.medicarePartB), 'Medicare Part B glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.healthNeeds.glossary.originalMedicare), 'Original Medicare glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.healthNeeds.glossary.chronicConditionExamples), 'Chronic condition examples glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.healthNeeds.glossary.provider), 'Provider glossary entry should be visible.').toBeVisible();
    }
}
