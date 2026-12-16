import {type Page, type Locator, expect, test} from "@playwright/test"
import { BasePage } from "../base.page"
import content from "../../test-data/medical.content.json"

export class FooterSection extends BasePage {

    readonly imgLogo;
    readonly lnkFepBlueOrg;
    readonly lnkBenefitPlans;
    readonly lnkContactUs;
    readonly lnkTermsAndPrivacy;
    readonly lnkRightsAndResponsibility;
    readonly lnkPoliciesAndGuidelines;
    readonly txtSummary;
    readonly txtCivilRights;
    readonly txtSpanish;
    readonly txtMandarin;
    readonly txtCopyRight;

    readonly lnkFacebook;
    readonly lnkYoutube;
    readonly lnkInstagram;
    readonly lnkLinkedin;

    constructor(page: Page) {
        super(page);
        this.lnkFepBlueOrg = page.locator('li').filter({ hasText: content.footer.fepBlueOrgLink });
        this.lnkBenefitPlans = page.getByRole('link', { name: content.footer.benefitPlansLink });
        this.lnkContactUs = page.getByRole('link', { name: content.footer.contactUsLink });
        this.lnkTermsAndPrivacy = page.getByRole('link', { name: content.footer.termsAndPrivacyLink });
        this.lnkRightsAndResponsibility = page.getByRole('link', { name: content.footer.rightsAndResponsibilitiesLink });
        this.lnkPoliciesAndGuidelines = page.getByRole('link', { name: content.footer.policiesAndGuidelinesLink });
        this.txtSummary = page.locator(`div.footer-legal>div>p:nth-child(1)`)
        this.txtCivilRights = page.getByText(content.footer.civilRights);
        this.txtSpanish = page.getByText(content.footer.spanish);
        this.txtMandarin = page.getByText(content.footer.mandarin);
        this.txtCopyRight = page.getByText(content.footer.copyright);
        this.imgLogo = page.getByRole('link', { name: 'Blue Cross Blue Shield' })

        this.lnkFacebook = page.getByRole('link', {name: 'Facebook'});
        this.lnkYoutube = page.getByRole('link', {name: 'Youtube'});
        this.lnkInstagram = page.getByRole('link', {name: 'Instagram'});
        this.lnkLinkedin = page.getByRole('link', {name: 'LinkedIn'});


    }
    async assertFooterSection(){

        await expect.soft(this.imgLogo, `FEP Blue Logo should be visible.`).toBeVisible();

        await expect.soft(this.lnkFepBlueOrg, `FEPBlue.org link should be visible.`).toBeVisible();
        await expect.soft(this.lnkFepBlueOrg, `FEPBlue.org link should have the text 'FepBlueOrg.org'.`).toHaveText(content.footer.fepBlueOrgLink)

        await expect.soft(this.lnkBenefitPlans, `Benefit Plans link should be displayed.`).toBeVisible();
        await expect.soft(this.lnkBenefitPlans, `Benefit Plans link should have text 'Benefit Plans'.`).toHaveText(content.footer.benefitPlansLink)

        await expect.soft(this.lnkContactUs, `Contact Us link should should be displayed.`).toBeVisible();
        await expect.soft(this.lnkContactUs, `Contact Us link should have text 'Contact Us'.`).toHaveText(content.footer.contactUsLink)

        await expect.soft(this.lnkTermsAndPrivacy, `Terms & Privacy link should should be displayed.`).toBeVisible();
        await expect.soft(this.lnkTermsAndPrivacy, `Terms & Privacy link should have text 'Terms & Privacy`).toHaveText(content.footer.termsAndPrivacyLink)

        await expect.soft(this.lnkRightsAndResponsibility, `Rights & Responsibilities link should should be displayed.`).toBeVisible();
        await expect.soft(this.lnkRightsAndResponsibility, `Rights & Responsibilities link should have text 'Rights & Responsibilities`).toHaveText(content.footer.rightsAndResponsibilitiesLink)

        await expect.soft(this.lnkPoliciesAndGuidelines, `Policies & Guidelines link should should be displayed.`).toBeVisible();
        await expect.soft(this.lnkPoliciesAndGuidelines, `Policies & Guidelines link should have text 'Policies & Guidelines`).toHaveText(content.footer.policiesAndGuidelinesLink)

        await expect.soft(this.txtSummary, `Legal Footer - Summary text should be displayed.`).toBeVisible();
        await expect.soft(this.txtSummary, `Legal Footer - Summary text should have the right verbiage.`).toHaveText(content.footer.summary)

        await expect.soft(this.txtCivilRights, `Legal Footer - Civil Rights text should be displayed.`).toBeVisible();
        await expect.soft(this.txtCivilRights,  `Legal Footer -  Civil Rights text should have the right verbiage.`).toHaveText(content.footer.civilRights)

        await expect.soft(this.txtSpanish, `Legal Footer - Spanish text should be displayed.`).toBeVisible();
        await expect.soft(this.txtSpanish, `Legal Footer - Spanish text should should have the right verbiage.`).toHaveText(content.footer.spanish);

        await expect.soft(this.txtMandarin, `Legal Footer - Chinese text should be displayed.`).toBeVisible();
        await expect.soft(this.txtMandarin,  `Legal Footer - Chinese text should should have the right verbiage.`).toHaveText(content.footer.mandarin)

        await expect.soft(this.txtCopyRight, `Legal Footer - Copyright text should be displayed.`).toBeVisible();
        await expect.soft(this.txtCopyRight, `Legal Footer - Copyright text should have text '© 2026 Blue Cross Blue Shield Association. All rights reserved.'.`).toHaveText(content.footer.copyright);

    }

    async footerTextLinks(): Promise<{ text: string; href: string }[]> {
        const links = await this.page.locator('li.footer-link a').evaluateAll(anchors =>
            anchors.map(a => ({ text: (a.textContent ?? '').replace(/\s+/g, ' ').trim(), href: (a as HTMLAnchorElement).href })));
        return links.filter(l => l.text && l.href);
    }

    async assertDeepLinks() {
        const links = await this.footerTextLinks();
        expect(links.length, 'The footer should have text links.').toBeGreaterThan(0);

        for (const link of links) {
            const url = new URL(link.href);
            const internal = url.hostname === 'fepblue.org' || url.hostname.endsWith('.fepblue.org');
            if (!internal) continue;

            await test.step(`${link.text} -> ${link.href}`, async () => {
                const anchor = this.page.locator('li.footer-link a').filter({ hasText: link.text }).first();
                const [popup] = await Promise.all([
                    this.page.context().waitForEvent('page'),
                    anchor.click(),
                ]);
                await popup.waitForLoadState('domcontentloaded');

                expect.soft(new URL(popup.url()).pathname.replace(/\/$/, ''), `${link.text} should open ${url.pathname}.`).toBe(url.pathname.replace(/\/$/, ''));
                expect.soft(new URL(popup.url()).hostname, `${link.text} should stay on fepblue.org.`).toMatch(/(^|\.)fepblue\.org$/);
                expect.soft(await popup.title(), `${link.text} page should have a title.`).not.toBe('');
                expect.soft(await popup.title(), `${link.text} should not land on an error page.`).not.toMatch(/404|not found|error/i);

                const response = await this.page.request.get(link.href);
                expect.soft(response.status(), `${link.text} (${link.href}) should respond without an error.`).toBeLessThan(400);

                await popup.close();
            });
        }
    }

    async assertSocialMediaLinks(){
        await expect.soft(this.lnkFacebook).toBeVisible()
        await expect.soft(this.lnkYoutube).toBeVisible()
        await expect.soft(this.lnkInstagram).toBeVisible()
        await expect.soft(this.lnkLinkedin).toBeVisible()
    }
}
