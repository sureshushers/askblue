import {type Page, type Locator, expect} from "@playwright/test"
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

    //social media links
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

        //Social Media Links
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

        // await this.assertSocialMediaLinks();
    }

    async assertSocialMediaLinks(){
        await expect.soft(this.lnkFacebook).toBeVisible()
        await expect.soft(this.lnkYoutube).toBeVisible()
        await expect.soft(this.lnkInstagram).toBeVisible()
        await expect.soft(this.lnkLinkedin).toBeVisible()
    }
}
