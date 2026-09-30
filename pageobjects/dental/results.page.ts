import { type Page, expect, type Locator } from "@playwright/test";
import content from "../../test-data/dental.content.json";

/**
 * Recommendation page - shows the recommended plan ("Standard Option" or
 * "High Option") at the end of the flow.
 */
export class ResultsPage {

    readonly txtRecommendedPlanHeading: Locator;
    readonly txtWeRecommend: Locator;
    readonly lnkFindAVisionPlan: Locator;
    readonly lnkFindAMedicalPlan: Locator;

    constructor(public readonly page: Page) {
        this.txtRecommendedPlanHeading = page.locator('h1');
        this.txtWeRecommend = page.getByText(content.recommendation.weRecommend);
        this.lnkFindAVisionPlan = page.getByRole('link', { name: 'Find a Vision Plan' });
        this.lnkFindAMedicalPlan = page.getByRole('link', { name: 'Find a Medical Plan' });
    }

    async assertRecommendedPlan(planName: string) {
        await expect.soft(this.txtRecommendedPlanHeading, `Recommended plan heading should mention "${planName}".`).toContainText(planName);
    }

    async assertCrossSellLinks() {
        await expect.soft(this.lnkFindAVisionPlan, 'Find a Vision Plan link should be visible.').toBeVisible();
        await expect.soft(this.lnkFindAMedicalPlan, 'Find a Medical Plan link should be visible.').toBeVisible();
    }
}
