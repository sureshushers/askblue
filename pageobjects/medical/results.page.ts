import { type Page, type Locator, expect } from "@playwright/test";
import content from "../../test-data/medical.content.json"

/**
 * Results page - shows the recommended plan at the end of the flow.
 */
export class ResultsPage {

    readonly txtRecommendedPlanHeading: Locator;
    readonly txtWeRecommend: Locator;
    readonly lnkFindADentalPlan: Locator;
    readonly lnkFindAVisionPlan: Locator;

    constructor(public readonly page: Page) {
        this.page = page;
        this.txtRecommendedPlanHeading = page.locator('h1');
        this.txtWeRecommend = page.getByText(content.recommendation.weRecommend);
        this.lnkFindADentalPlan = page.getByRole('link', { name: 'Find a Dental Plan' });
        this.lnkFindAVisionPlan = page.getByRole('link', { name: 'Find a Vision Plan' });
    }

    async assertRecommendedPlan(planName: string) {
        await expect.soft(this.txtRecommendedPlanHeading, `Recommended plan heading should mention "${planName}".`).toContainText(planName);
    }

    async assertCrossSellLinks() {
        await expect.soft(this.lnkFindADentalPlan, 'Find a Dental Plan link should be visible.').toBeVisible();
        await expect.soft(this.lnkFindAVisionPlan, 'Find a Vision Plan link should be visible.').toBeVisible();
    }
}
