import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/medical.content.json"

export type ResponseSection = 'About You' | 'Current Needs' | 'Future Needs' | 'Prescriptions' | 'Budget';

export class ResultsPage extends BasePage {

    readonly txtRecommendedPlanHeading: Locator;
    readonly txtWeRecommend: Locator;
    readonly lnkFindADentalPlan: Locator;
    readonly lnkFindAVisionPlan: Locator;

    readonly tabPlanOverview: Locator;
    readonly tabCostOptions: Locator;

    constructor(page: Page) {
        super(page);
        this.txtRecommendedPlanHeading = page.locator('h1');
        this.txtWeRecommend = page.getByText(content.recommendation.weRecommend);
        this.lnkFindADentalPlan = page.getByRole('link', { name: 'Find a Dental Plan' });
        this.lnkFindAVisionPlan = page.getByRole('link', { name: 'Find a Vision Plan' });

        this.tabPlanOverview = page.locator('.control-tab-wrapper .tab1');
        this.tabCostOptions = page.locator('.control-tab-wrapper .tab2');
    }

    editLink(section: ResponseSection): Locator {
        return this.page.getByRole('link', { name: `Edit ${section}` });
    }

    responseTile(section: ResponseSection): Locator {
        return this.page.getByRole('heading', { level: 3, name: section, exact: true }).locator('xpath=following-sibling::ul[1]');
    }

    async getPremiumOverview() {
        const card = this.page.locator('div')
            .filter({ has: this.page.getByRole('heading', { level: 2, name: / Overview$/ }) })
            .filter({ hasText: 'Enrollment code' })
            .last();
        const text = (await card.innerText()).replace(/\s+/g, ' ');
        const m = text.match(/Your (\d{4}) Premium (\$[\d,.]+) Bi-Weekly \(([^)]+)\) Enrollment code (\w+)/);
        if (!m) throw new Error(`Premium block not found in overview card: "${text.slice(0, 300)}"`);
        return { year: Number(m[1]), biweekly: m[2], coverage: m[3], code: m[4] };
    }

    qleCard(): Locator {
        return this.page.locator('div')
            .filter({ has: this.page.getByText(content.qle.heading, { exact: true }) })
            .filter({ hasText: 'Enrollment code' })
            .last();
    }

    async qleText(): Promise<string> {
        return (await this.qleCard().innerText()).replace(/\s+/g, ' ');
    }

    async assertRecommendedPlan(planName: string) {
        await expect.soft(this.txtRecommendedPlanHeading, `Recommended plan heading should mention "${planName}".`).toContainText(planName);
    }

    async assertCrossSellLinks() {
        await expect.soft(this.lnkFindADentalPlan, 'Find a Dental Plan link should be visible.').toBeVisible();
        await expect.soft(this.lnkFindAVisionPlan, 'Find a Vision Plan link should be visible.').toBeVisible();
    }
}
