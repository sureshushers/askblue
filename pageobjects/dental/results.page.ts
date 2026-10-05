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

    editLink(section: string): Locator {
        return this.page.getByRole('link', { name: `Edit ${section}` });
    }

    /** The bullet list of answers shown under a "Your Responses" tile. */
    responseTile(section: string): Locator {
        return this.page.getByRole('heading', { level: 3, name: section, exact: true }).locator('xpath=following-sibling::ul[1]');
    }

    /** Description paragraphs of a "Good News!" cross-sell box, found by its plan-finder heading. */
    goodNewsBox(plan: 'Dental' | 'Medical' | 'Vision'): Locator {
        return this.page.getByRole('heading', { level: 2, name: new RegExp(`${plan} Plan Finder`) }).locator('xpath=following-sibling::p[position() <= 2]');
    }

    async assertRecommendedPlan(planName: string) {
        await expect.soft(this.txtRecommendedPlanHeading, `Recommended plan heading should mention "${planName}".`).toContainText(planName);
    }

    async assertCrossSellLinks() {
        await expect.soft(this.lnkFindAVisionPlan, 'Find a Vision Plan link should be visible.').toBeVisible();
        await expect.soft(this.lnkFindAMedicalPlan, 'Find a Medical Plan link should be visible.').toBeVisible();
    }
}
