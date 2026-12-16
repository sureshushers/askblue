import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"

export class ProgressBarSection extends BasePage {

    readonly nav: Locator;

    constructor(page: Page) {
        super(page);
        this.nav = page.locator('nav:not(#mobile-nav)').filter({ hasText: 'About You' });
    }

    step(name: string): Locator {
        return this.nav.getByRole('listitem').filter({ hasText: name });
    }

    async goTo(name: string) {
        await this.click(this.step(name), `the "${name}" step in the progress bar`);
    }

    async assertStepDisabled(name: string) {
        await expect.soft(this.step(name), `"${name}" step should be greyed out.`).toHaveClass(/disabled-step/);
    }

    async assertStepEnabled(name: string) {
        await expect.soft(this.step(name), `"${name}" step should be reachable.`).not.toHaveClass(/disabled-step/);
    }
}
