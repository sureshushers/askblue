import {type Page, type Locator, expect} from "@playwright/test"

export class FooterSection{
    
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

    constructor(public readonly page:Page){
        this.page = page;
        this.lnkFepBlueOrg = page.locator('li').filter({ hasText: 'fepblue.org' });
        this.lnkBenefitPlans = page.getByRole('link', { name: 'Benefit Plans' });
        this.lnkContactUs = page.getByRole('link', { name: 'Contact Us' });
        this.lnkTermsAndPrivacy = page.getByRole('link', { name: 'Terms & Privacy' });
        this.lnkRightsAndResponsibility = page.getByRole('link', { name: 'Rights & Responsibilities' });
        this.lnkPoliciesAndGuidelines = page.getByRole('link', { name: 'Policies & Guidelines' });
        // this.txtSummary = page.getByText('This is a summary of the');
        this.txtSummary = page.locator(`div.footer-legal>div>p:nth-child(1)`)
        this.txtCivilRights = page.getByText('The Blue Cross and Blue Shield Service Benefit Plan complies with applicable');
        this.txtSpanish = page.getByText('Para obtener asistencia en');
        this.txtMandarin = page.getByText('請撥打您 ID 卡上的客服號碼以尋求中文協助');
        // this.txtCopyRight = page.getByText('2026 Blue Cross Blue Shield Association');
        this.txtCopyRight = page.getByText('© 2026 Blue Cross Blue Shield');
        this.imgLogo = page.getByRole('link', { name: 'Blue Cross Blue Shield' })

        //Social Media Links
        this.lnkFacebook = page.getByRole('link', {name: 'Facebook'});
        this.lnkYoutube = page.getByRole('link', {name: 'Youtube'});
        this.lnkInstagram = page.getByRole('link', {name: 'Instagram'});
        this.lnkLinkedin = page.getByRole('link', {name: 'LinkedIn'});


    }
    async assertFooterSection(){

        await expect.soft(this.imgLogo, `FEP Blue Logo should be visible.`).toBeVisible();
        // await expect.soft(this.imgLogo).toBe

        await expect.soft(this.lnkFepBlueOrg, `FEPBlue.org link should be visible.`).toBeVisible();
        await expect.soft(this.lnkFepBlueOrg, `FEPBlue.org link should have the text 'FepBlueOrg.org'.`).toHaveText('fepblue.org')

        await expect.soft(this.lnkBenefitPlans, `Benefit Plans link should be displayed.`).toBeVisible();
        await expect.soft(this.lnkBenefitPlans, `Benefit Plans link should have text 'Benefit Plans'.`).toHaveText('Benefit Plans')

        await expect.soft(this.lnkContactUs, `Contact Us link should should be displayed.`).toBeVisible();
        await expect.soft(this.lnkContactUs, `Contact Us link should have text 'Contact Us'.`).toHaveText('Contact Us')

        await expect.soft(this.lnkTermsAndPrivacy, `Terms & Privacy link should should be displayed.`).toBeVisible();
        await expect.soft(this.lnkTermsAndPrivacy, `Terms & Privacy link should have text 'Terms & Privacy`).toHaveText('Terms & Privacy')

        await expect.soft(this.lnkRightsAndResponsibility, `Rights & Responsibilities link should should be displayed.`).toBeVisible();
        await expect.soft(this.lnkRightsAndResponsibility, `Rights & Responsibilities link should have text 'Rights & Responsibilities`).toHaveText('Rights & Responsibilities')

        await expect.soft(this.lnkPoliciesAndGuidelines, `Policies & Guidelines link should should be displayed.`).toBeVisible();
        await expect.soft(this.lnkPoliciesAndGuidelines, `Policies & Guidelines link should have text 'Policies & Guidelines`).toHaveText('Policies & Guidelines')

        await expect.soft(this.txtSummary, `Legal Footer - Summary text should be displayed.`).toBeVisible();
        await expect.soft(this.txtSummary, `Legal Footer - Summary text should have the right verbiage.`).toHaveText(`This is a summary of the features of the Blue Cross and Blue Shield Service Benefit Plan. Before making a final decision, please read the Plan's Federal Employees Health Benefits Program brochures (FEP Blue Standard® and FEP Blue Basic®: RI 71-005; FEP Blue Focus®: RI 71-017) and the Postal Service Health Benefits Program brochures (FEP Blue Standard® and FEP Blue Basic®: RI 71-020; FEP Blue Focus®: RI 71-025). All benefits are subject to the definitions, limitations and exclusions set forth in the brochures.`)

        await expect.soft(this.txtCivilRights, `Legal Footer - Civil Rights text should be displayed.`).toBeVisible();
        await expect.soft(this.txtCivilRights,  `Legal Footer -  Civil Rights text should have the right verbiage.`).toHaveText(`The Blue Cross and Blue Shield Service Benefit Plan complies with applicable Federal civil rights laws and does not discriminate on the basis of race, color, national origin, age, disability, or sex.`)

        await expect.soft(this.txtSpanish, `Legal Footer - Spanish text should be displayed.`).toBeVisible();
        await expect.soft(this.txtSpanish, `Legal Footer - Spanish text should should have the right verbiage.`).toHaveText(`Para obtener asistencia en español, llame al servicio de atención al cliente al número que aparece en su tarjeta de identificación.`);

        await expect.soft(this.txtMandarin, `Legal Footer - Chinese text should be displayed.`).toBeVisible();
        await expect.soft(this.txtMandarin,  `Legal Footer - Chinese text should should have the right verbiage.`).toHaveText(`請撥打您 ID 卡上的客服號碼以尋求中文協助。`)

        await expect.soft(this.txtCopyRight, `Legal Footer - Copyright text should be displayed.`).toBeVisible();
        await expect.soft(this.txtCopyRight, `Legal Footer - Copyright text should have text '© 2026 Blue Cross Blue Shield Association. All rights reserved.'.`).toHaveText(`© 2026 Blue Cross Blue Shield Association. All rights reserved.`);

        // await this.assertSocialMediaLinks();
    }

    async assertSocialMediaLinks(){
        await expect.soft(this.lnkFacebook).toBeVisible()
        await expect.soft(this.lnkYoutube).toBeVisible()
        await expect.soft(this.lnkInstagram).toBeVisible()
        await expect.soft(this.lnkLinkedin).toBeVisible()
    }
}