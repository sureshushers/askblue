import { type Page, type Locator, expect } from "@playwright/test";

/**
 * Results page - shows the recommended plan at the end of the flow.
 */
export class ResultsPage {

    readonly txtRecommendedPlanHeading: Locator;

    constructor(public readonly page: Page) {
        this.page = page;
        this.txtRecommendedPlanHeading = page.locator('h1');
    }

    async assertRecommendedPlan(planName: string) {
        await expect.soft(this.txtRecommendedPlanHeading, `Recommended plan heading should mention "${planName}".`).toContainText(planName);
    }
}
