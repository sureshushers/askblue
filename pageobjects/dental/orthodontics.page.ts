import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/dental.content.json";

/**
 * Orthodontics page - the final question page in the recommendation flow.
 * Selecting the $3,500 lifetime-maximum option is the fifth and last High
 * Option trigger in the AskBlue Dental logic.
 */
export class OrthodonticsPage extends BasePage {

    readonly txtHeader: Locator;
    readonly txtQuestion: Locator;
    readonly rdoLowerLifetimeMax: Locator;
    readonly rdoHigherLifetimeMax: Locator;
    readonly rdoNotApplicable: Locator;
    readonly lnkPricingTool: Locator;

    readonly txtGlossaryHeading: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByRole('heading', { name: content.orthodontics.header });
        this.txtQuestion = page.getByText(content.orthodontics.question);
        this.rdoLowerLifetimeMax = page.getByRole('radio', { name: content.orthodontics.lowerPremium });
        this.rdoHigherLifetimeMax = page.getByRole('radio', { name: content.orthodontics.higherPremium });
        this.rdoNotApplicable = page.getByRole('radio', { name: content.orthodontics.notApplicable });
        this.lnkPricingTool = page.getByRole('link', { name: content.orthodontics.pricingToolLink });

        this.txtGlossaryHeading = page.getByRole('heading', { name: content.orthodontics.glossary.heading });

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Orthodontics header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtQuestion, 'Orthodontic coverage question text check').toBeVisible();
        await expect.soft(this.rdoLowerLifetimeMax, '$2,500 lifetime max radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoHigherLifetimeMax, '$3,500 lifetime max radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoNotApplicable, '"Not applicable" radio should be visible and enabled.').toBeVisible();
    }

    async assertLinks() {
        await expect.soft(this.lnkPricingTool, 'Dental Care Pricing Tool link should be visible.').toBeVisible();
    }

    async assertGlossarySection() {
        await expect.soft(this.txtGlossaryHeading, 'Glossary heading should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.orthodontics.glossary.lifetimeMaximum), 'Lifetime maximum glossary entry should be visible.').toBeVisible();
    }
}
