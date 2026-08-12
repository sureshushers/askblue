import {type Page, expect, type Locator} from '@playwright/test'

export class AboutYouSection{

    readonly page:Page
    readonly txtEyeBrow:Locator;
    readonly lnkAboutYouTab:Locator;
    readonly txtHeader1:Locator;
    readonly txtHeader2:Locator;
    readonly txtHeader3:Locator;

    //Program question (new as of this refresh - FEHB vs PSHB)
    readonly txtProgram: Locator;
    readonly rdoFederalEmployeesHealth: Locator;
    readonly rdoPostalServiceHealth: Locator;

    //Question 1 - Employment status
    readonly txtEmploymentStatus:Locator;
    readonly txtEmployed: Locator;
    readonly rdoEmployed:Locator
    readonly txtRetired: Locator;
    readonly rdoRetired:Locator


    //Question 2 - Agency
    readonly txtAgency:Locator;
    readonly txtDepartmentOfDefense: Locator;
    readonly rdoDepartmentOfDefense:Locator
    readonly txtDepartmentOfEnergy: Locator;
    readonly rdoDepartmentOfEnengy:Locator
    readonly txtDepartmentOfVeterans: Locator;
    readonly rdoDepartmentOfVeterans:Locator;
    readonly txtDepartmentOfHomelandSecurity: Locator;
    readonly rdoDepartmentOfHomelandSecurity:Locator;
    readonly txtDepartmentOfCommerce: Locator;
    readonly rdoDepartmentOfCommerce:Locator;
    readonly txtDepartmentOfEnvironmentalProtection: Locator;
    readonly rdoDepartmentOfEnvironmentalProtection:Locator;
    readonly txtDepartmentOfHealthService: Locator;
    readonly rdoDepartmentOfHealthService:Locator;
    readonly txtOthers: Locator;
    readonly rdoOthers:Locator;
    readonly txtNotSure: Locator;
    readonly rdoNotSure:Locator;
    // Note: "U.S. Postal Service" is no longer an Agency option - USPS employees now
    // answer "Postal Service Health Benefits (PSHB)" in the Program question above instead.

    //Question 3 - Who needs coverage
    readonly txtWhoNeedsCoverage: Locator;
    readonly txtSelfOnly: Locator;
    readonly rdoSelfOnly: Locator;
    readonly txtFamily: Locator;
    readonly rdoFamily: Locator;
    readonly txtSelfAndOne: Locator;
    readonly rodSelfAndOne: Locator;

    readonly txtKeepInMind: Locator;
    readonly txtMessage: Locator;

    readonly btnNext: Locator;

    constructor(page:Page){
        this.page = page;
        this.txtEyeBrow = page.getByText('AskBlue BCBS FEP Medical Plan Finder');
        this.txtHeader1 = page.getByText('First, tell us a little');
        this.txtHeader2 = page.getByText('about yourself.')
        this.txtHeader3 = page.getByText('If you are a dependent,');

        //Program question
        this.txtProgram = page.getByText('Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?');
        this.rdoFederalEmployeesHealth = page.getByRole('radio', { name: 'Federal Employees Health Benefits (FEHB)' });
        this.rdoPostalServiceHealth = page.getByRole('radio', { name: 'Postal Service Health Benefits (PSHB)' });

        //Question 1 - Employment status
        this.txtEmploymentStatus = page.getByText('What is your current employment status?');
        this.rdoEmployed = page.getByRole('radio', { name: `I'm employed` });
        this.txtEmployed = this.rdoEmployed;
        this.rdoRetired = page.getByRole('radio', { name: `I'm retired or plan to retire` });
        this.txtRetired = this.rdoRetired;

        //Question 2 - Agency
        this.txtAgency = page.getByText(`Tell us the federal agency you're currently working for or retired from.`);
        this.rdoDepartmentOfDefense = page.getByRole('radio', { name: 'Department of Defense' });
        this.txtDepartmentOfDefense = this.rdoDepartmentOfDefense;
        this.rdoDepartmentOfEnengy = page.getByRole('radio', { name: 'Department of Energy' });
        this.txtDepartmentOfEnergy = this.rdoDepartmentOfEnengy;
        this.rdoDepartmentOfVeterans = page.getByRole('radio', { name: 'Department of Veterans Affairs' });
        this.txtDepartmentOfVeterans = this.rdoDepartmentOfVeterans;
        this.rdoDepartmentOfHomelandSecurity = page.getByRole('radio', { name: 'Department of Homeland Security' });
        this.txtDepartmentOfHomelandSecurity = this.rdoDepartmentOfHomelandSecurity;
        this.rdoDepartmentOfCommerce = page.getByRole('radio', { name: 'Department of Commerce' });
        this.txtDepartmentOfCommerce = this.rdoDepartmentOfCommerce;
        this.rdoDepartmentOfEnvironmentalProtection = page.getByRole('radio', { name: 'Environmental Protection Agency' });
        this.txtDepartmentOfEnvironmentalProtection = this.rdoDepartmentOfEnvironmentalProtection;
        this.rdoDepartmentOfHealthService = page.getByRole('radio', { name: 'Health and Human Services' });
        this.txtDepartmentOfHealthService = this.rdoDepartmentOfHealthService;
        this.rdoOthers = page.getByRole('radio', { name: 'Other', exact: true });
        this.txtOthers = this.rdoOthers;
        this.rdoNotSure = page.getByRole('radio', { name: `I'm Not Sure` });
        this.txtNotSure = this.rdoNotSure;

        //Question 3 - Who needs coverage
        this.txtWhoNeedsCoverage = page.getByText('Who needs health care coverage in your household?');
        this.rdoSelfOnly = page.getByRole('radio', { name: 'Only I need health care coverage.' });
        this.txtSelfOnly = this.rdoSelfOnly;
        this.rodSelfAndOne = page.getByRole('radio', { name: 'One other person and I need health care coverage.' });
        this.txtSelfAndOne = this.rodSelfAndOne;
        this.rdoFamily = page.getByRole('radio', { name: 'My family and I need health care coverage.' });
        this.txtFamily = this.rdoFamily;

        //Glossary Section
        this.txtKeepInMind = page.getByRole('heading', { name: 'Keep in mind' });
        this.txtMessage = page.getByText('As you answer the following');

        this.btnNext = page.getByRole('button', { name: 'Next' });

    }

    async clickNext(){
        await this.btnNext.click();
    }

    async getAllPageDetails(){
        // Legacy exploratory helper. There are now multiple <fieldset> groups on this
        // page (Program, Employment, Agency, Coverage), so a bare `fieldset` locator
        // resolves to more than one element and violates Playwright's strict mode on
        // `.click()`. Scope to the first group instead of asserting on all of them.
        await this.page.locator(`fieldset`).first().click()
    }

    async assertEyeBrow(){
        await expect.soft(this.txtEyeBrow,`AskBlue EyeBrow`).toBeVisible()
        await expect.soft(this.txtEyeBrow, `AskBlue EyeBrow`).toHaveText(`AskBlue BCBS FEP Medical Plan Finder`)
    }

    async assertHeroHeader(){
        await expect.soft(this.txtHeader1,`Hero Header 1`).toBeVisible()
        await expect.soft(this.txtHeader1, `Hero Header 1`).toHaveText(`First, tell us a little`)
        await expect.soft(this.txtHeader2,`Hero Header 2`).toBeVisible()
        await expect.soft(this.txtHeader2, `Hero Header 2`).toHaveText(`about yourself.`)
        await expect.soft(this.txtHeader3,`Secondary Header`).toBeVisible()
        await expect.soft(this.txtHeader3, `Secondary Header`).toHaveText(`If you are a dependent, please answer these questions as though you are the primary contract holder.`)

    }

    async assertProgramQuestion(){
        await expect.soft(this.txtProgram, 'Program question text check').toBeVisible()
        await expect.soft(this.rdoFederalEmployeesHealth, 'FEHB radio button should be visible and enabled.').toBeVisible()
        await expect.soft(this.rdoPostalServiceHealth, 'PSHB radio button should be visible and enabled.').toBeVisible()
    }

    async assertQuestionSection(){
        await this.assertProgramQuestion();

        await expect.soft(this.txtEmploymentStatus, 'Question on Employment status text check').toBeVisible()
        await expect.soft(this.rdoEmployed, 'I\'m employed radio button should be visible and enabled').toBeVisible()
        await expect.soft(this.rdoRetired, 'Retired radio button should be visible and enabled').toBeVisible()
        await expect.soft(this.rdoRetired, 'Retired radio button should be unchecked by default').toBeChecked({checked:false})

        // The Agency question only renders once both the Program and Employment
        // Status questions are answered (it doesn't apply to PSHB/postal employees).
        await this.rdoFederalEmployeesHealth.click();
        await this.rdoEmployed.click();

        await expect.soft(this.txtAgency, 'Federal Agency Question text check').toBeVisible()
        await expect.soft(this.rdoDepartmentOfDefense, 'Department of Defense radio button should be visible and enabled').toBeVisible()
        await expect.soft(this.rdoDepartmentOfEnengy, 'Department of Energy radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoDepartmentOfVeterans, 'Department of Veterans radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoDepartmentOfHomelandSecurity, 'Department of Homeland Security radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoDepartmentOfCommerce, 'Department of Commerce radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoDepartmentOfEnvironmentalProtection, 'Department of Environment Protection radio button should be visible and enabled.').toBeVisible()
        await expect.soft(this.rdoDepartmentOfHealthService, 'Health and Human Service radio button should be visible and enabled.').toBeVisible()
        await expect.soft(this.rdoOthers, 'Others radio button should be visible and enabled.').toBeVisible()
        await expect.soft(this.rdoNotSure, 'I\'m not sure radio button should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtWhoNeedsCoverage, 'Who needs coverage text check').toBeVisible()
        await expect.soft(this.rdoSelfOnly, 'Self Only radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rodSelfAndOne, 'Self+1 radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoFamily, 'Family radio button should be visible and enabled.').toBeVisible();
    }

    async assertGlossarySection(){
        await expect.soft(this.txtKeepInMind, 'Glossary Heading text check').toHaveText("Keep in mind");
        await expect.soft(this.txtMessage, 'Glossary Message text check').toHaveText('As you answer the following questions, please be sure to keep your current and future needs in mind.')
    }




}
