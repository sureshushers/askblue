import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/vision.content.json";

/**
 * Vision Costs page - a single 1-7 agree/disagree scale question (unlike
 * Dental, which has two on the same page, so no legend-scoping is needed here -
 * just exact:true, since "Agree" is a substring of "Disagree"/"Strongly
 * Disagree"/"Strongly Agree" and would otherwise match multiple score buttons).
 * A score of 6 or 7 is the fourth and final High Option trigger.
 */
export class VisionCostsPage extends BasePage {

    readonly txtHeader: Locator;
    readonly txtQuestion: Locator;
    readonly txtGlossaryHeading: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByRole('heading', { name: content.visionCosts.header });
        this.txtQuestion = page.getByText(content.visionCosts.higherPremiumForUnexpectedNeedsQuestion);
        this.txtGlossaryHeading = page.getByRole('heading', { name: content.visionCosts.glossary.heading });

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async selectHigherPremiumForUnexpectedNeeds(score: 1 | 2 | 3 | 4 | 5 | 6 | 7) {
        // Self Only names the scale points ("Strongly Disagree"...); Self+1/Family names them "1"-"7".
        await this.selectRadio(this.page.getByRole('radio', { name: this.scaleLabel(score), exact: true })
            .or(this.page.getByRole('radio', { name: String(score), exact: true })));
    }

    private scaleLabel(score: 1 | 2 | 3 | 4 | 5 | 6 | 7) {
        const labels = content.visionCosts.scale;
        return [
            labels.stronglyDisagree,
            labels.disagree,
            labels.moderatelyDisagree,
            labels.neutral,
            labels.slightlyAgree,
            labels.agree,
            labels.stronglyAgree,
        ][score - 1];
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Vision Costs header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtQuestion, 'Higher premium for unexpected needs question text check').toBeVisible();
        for (const score of [1, 2, 3, 4, 5, 6, 7] as const) {
            await expect.soft(this.page.getByRole('radio', { name: this.scaleLabel(score), exact: true }), `Scale button ${score} should be visible.`).toBeVisible();
        }
    }

    async assertGlossarySection() {
        await expect.soft(this.txtGlossaryHeading, 'Glossary heading should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.visionCosts.glossary.unexpectedVisionNeeds), 'Unexpected vision needs glossary entry should be visible.').toBeVisible();
    }
}
