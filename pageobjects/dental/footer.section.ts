import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/dental.content.json";

export class FooterSection extends BasePage {

    readonly lnkDomain: Locator;
    readonly lnkPlanOptions: Locator;
    readonly lnkContactUs: Locator;
    readonly lnkPolicies: Locator;
    readonly txtSummary: Locator;
    readonly txtTrademark: Locator;
    readonly txtAssociation: Locator;
    readonly txtCopyright: Locator;

    constructor(page: Page) {
        super(page);
        this.lnkDomain = page.getByRole('link', { name: content.footer.domainLink });
        this.lnkPlanOptions = page.getByRole('link', { name: content.footer.planOptionsLink });
        this.lnkContactUs = page.getByRole('link', { name: content.footer.contactUsLink });
        this.lnkPolicies = page.getByRole('link', { name: content.footer.policiesLink });
        this.txtSummary = page.getByText(content.footer.summary);
        this.txtTrademark = page.getByText(content.footer.trademark);
        this.txtAssociation = page.getByText(content.footer.association);
        this.txtCopyright = page.getByText(content.footer.copyright);
    }

    async assertFooterSection() {
        await expect.soft(this.lnkDomain, 'Domain link should be visible.').toBeVisible();
        await expect.soft(this.lnkPlanOptions, 'Plan Options link should be visible.').toBeVisible();
        await expect.soft(this.lnkContactUs, 'Contact Us link should be visible.').toBeVisible();
        await expect.soft(this.lnkPolicies, 'Policies link should be visible.').toBeVisible();
        await expect.soft(this.txtSummary, 'Legal summary text should be visible.').toBeVisible();
        await expect.soft(this.txtTrademark, 'Trademark text should be visible.').toBeVisible();
        await expect.soft(this.txtAssociation, 'Association text should be visible.').toBeVisible();
        await expect.soft(this.txtCopyright, 'Copyright text should be visible.').toBeVisible();
    }
}
