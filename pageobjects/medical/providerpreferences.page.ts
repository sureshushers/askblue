import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/medical.content.json"

/**
 * Provider Preferences page (nav tab: "Budget") - the final question page in
 * the recommendation flow, leading to the Results page.
 */
export class ProviderPreferencesPage extends BasePage {

    readonly txtHeader: Locator;
    readonly txtQuestion: Locator;
    readonly rdoFlexibilityToSeeProviders: Locator;
    readonly rdoNoDeductible: Locator;
    readonly rdoLowestPremiums: Locator;

    readonly txtGlossaryHeading: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByText(content.providerPreferences.header);
        this.txtQuestion = page.getByText(content.providerPreferences.question);
        // Wording varies by coverage ("I prefer flexible plan with no deductible" vs "We prefer predictable
        // costs and no deductible"), so match the part every variant shares.
        this.rdoFlexibilityToSeeProviders = page.getByRole('radio', { name: /flexibility to see both in-network and out-of-network providers/ });
        this.rdoNoDeductible = page.getByRole('radio', { name: /no deductible/ });
        this.rdoLowestPremiums = page.getByRole('radio', { name: /the lowest premiums possible/ });

        this.txtGlossaryHeading = page.getByRole('heading', { name: content.providerPreferences.glossary.heading });

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async selectFlexibilityToSeeProviders() {
        await this.selectRadio(this.rdoFlexibilityToSeeProviders);
    }

    async selectNoDeductible() {
        await this.selectRadio(this.rdoNoDeductible);
    }

    async selectLowestPremiums() {
        await this.selectRadio(this.rdoLowestPremiums);
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Budget header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtQuestion, 'Health plan priority question text check').toBeVisible();
        await expect.soft(this.rdoFlexibilityToSeeProviders, 'Flexibility to see providers radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoNoDeductible, 'No deductible radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoLowestPremiums, 'Lowest premiums radio should be visible and enabled.').toBeVisible();
    }

    async assertGlossarySection() {
        await expect.soft(this.txtGlossaryHeading, 'Glossary heading should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.providerPreferences.glossary.coinsurance), 'Coinsurance glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.providerPreferences.glossary.deductible), 'Deductible glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.providerPreferences.glossary.inNetworkProviders), 'In-network providers glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.providerPreferences.glossary.outOfNetworkProviders), 'Out-of-network providers glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.providerPreferences.glossary.premium), 'Premium glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.providerPreferences.glossary.copay), 'Copay glossary entry should be visible.').toBeVisible();
    }
}
