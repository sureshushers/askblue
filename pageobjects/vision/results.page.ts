import { type Page, expect, type Locator } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/vision.content.json";

/**
 * Recommendation page - shows the recommended plan ("Standard Option" or
 * "High Option") at the end of the flow.
 */
export class ResultsPage extends BasePage {

    readonly txtRecommendedPlanHeading: Locator;
    readonly txtWeRecommend: Locator;
    readonly lnkFindADentalPlan: Locator;
    readonly lnkFindAMedicalPlan: Locator;
    readonly txtGoodNewsHeading: Locator;

    constructor(page: Page) {
        super(page);
        this.txtRecommendedPlanHeading = page.locator('h1');
        this.txtWeRecommend = page.getByText(content.recommendation.weRecommend);
        this.lnkFindADentalPlan = page.getByRole('link', { name: 'Find a Dental Plan' });
        this.lnkFindAMedicalPlan = page.getByRole('link', { name: 'Find a Medical Plan' });
        this.txtGoodNewsHeading = page.getByRole('heading', { name: /Good News! You.re Eligible for Additional Coverage/ });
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

    /**
     * Premium line of the recommended plan's "<Plan> Overview" card, e.g.
     * "Your 2026 Premium: $10.68 Bi-weekly (Self & Family)". Vision shows no enrollment code.
     */
    async getPremiumOverview() {
        const card = this.page.locator('div')
            .filter({ has: this.page.getByRole('heading', { level: 2, name: / Overview$/ }) })
            .filter({ hasText: 'Premium' })
            .last();
        const text = (await card.innerText()).replace(/\s+/g, ' ');
        const m = text.match(/Your (\d{4}) Premium:? (\$[\d,.]+) Bi-weekly \(([^)]+)\)/i);
        if (!m) throw new Error(`Premium line not found in overview card: "${text.slice(0, 300)}"`);
        return { year: Number(m[1]), biweekly: m[2], coverage: m[3] };
    }

    async assertRecommendedPlan(planName: string) {
        await expect.soft(this.txtRecommendedPlanHeading, `Recommended plan heading should mention "${planName}".`).toContainText(planName);
    }

    async assertCrossSellLinks() {
        await expect.soft(this.lnkFindADentalPlan, 'Find a Dental Plan link should be visible.').toBeVisible();
        await expect.soft(this.lnkFindAMedicalPlan, 'Find a Medical Plan link should be visible.').toBeVisible();
    }
}
