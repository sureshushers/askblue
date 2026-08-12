import { type Page, type Locator } from "@playwright/test";
import content from "../test-data/content.json"

/**
 * Provider Preferences page - the final question page in the recommendation flow,
 * leading to the Results page. Locators below are carried over verbatim from the
 * original Codegen recording (tests/logic.spec.ts) against the live site.
 * Verbiage assertions still need to be added once confirmed against the live/staging site.
 */
export class ProviderPreferencesPage {

    readonly rdoFlexibilityToSeeProviders: Locator;
    readonly btnNext: Locator;

    constructor(public readonly page: Page) {
        this.page = page;
        this.rdoFlexibilityToSeeProviders = page.getByRole('radio', { name: content.providerPreferences.flexibilityToSeeProviders });
        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async selectFlexibilityToSeeProviders() {
        await this.rdoFlexibilityToSeeProviders.click();
    }

    async clickNext() {
        await this.btnNext.click();
    }
}
