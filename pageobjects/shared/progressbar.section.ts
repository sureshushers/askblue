import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"

export class ProgressBarSection extends BasePage {

    readonly nav: Locator;
    // Phones show the steps inside a menu instead of a bar.
    readonly phone: boolean;

    constructor(page: Page) {
        super(page);
        this.phone = (page.viewportSize()?.width ?? 1500) < 768;
        this.nav = page.locator(this.phone ? '#mobile-nav' : 'nav:not(#mobile-nav)').filter({ hasText: 'About You' });
    }

    step(name: string): Locator {
        return this.nav.getByRole('listitem').filter({ hasText: name });
    }

    async goTo(name: string) {
        const menu = this.nav.getByRole('button');
        if (this.phone && (await menu.getAttribute('aria-expanded')) !== 'true') await this.click(menu, 'the menu button');
        await this.click(this.step(name), `the "${name}" step in the progress bar`);
    }

    async assertStepDisabled(name: string) {
        await expect.soft(this.step(name), `"${name}" step should be greyed out.`).toHaveClass(/disabled-step/);
    }

    async assertStepEnabled(name: string) {
        await expect.soft(this.step(name), `"${name}" step should be reachable.`).not.toHaveClass(/disabled-step/);
    }
}
