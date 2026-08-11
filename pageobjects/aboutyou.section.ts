import {type Page, expect, type Locator} from '@playwright/test'

export class AboutYouSection{

    readonly page:Page
    readonly txtEyeBrow:Locator;
    readonly lnkAboutYouTab:Locator;
    readonly txtHeader1:Locator;
    readonly txtHeader2:Locator;
    readonly txtHeader3:Locator;

    //Question 1
    readonly txtEmploymentStatus:Locator;
    readonly txtEmployed: Locator;
    readonly rdoEmployed:Locator
    readonly txtRetired: Locator;
    readonly rdoRetired:Locator


    //Question 2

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
    readonly txtUSPS: Locator;
    readonly rdoUSPS:Locator;
    readonly txtOthers: Locator;
    readonly rdoOthers:Locator;
    readonly txtNotSure: Locator;
    readonly rdoNotSure:Locator;

    //Question 3
    readonly txtWhoNeedsCoverage: Locator;
    readonly txtSelfOnly: Locator;
    readonly rdoSelfOnly: Locator;
    readonly txtFamily: Locator;
    readonly rdoFamily: Locator;
    readonly txtSelfAndOne: Locator;
    readonly rodSelfAndOne: Locator;

    readonly txtKeepInMind: Locator;
    readonly txtMessage: Locator;

    constructor(page:Page){
        this.page = page;
        this.txtEyeBrow = page.getByText('AskBlue FEP Medical Plan');
        this.txtHeader1 = page.getByText('First, tell us a little');
        this.txtHeader2 = page.getByText('about yourself.')
        this.txtHeader3 = page.getByText('If you are a dependent,');
     
        //Question 1
        this.txtEmploymentStatus = page.locator(`legend[id='q1']>span`);
        this.txtEmployed = page.locator(`label[for="q1_employed"]`);
        this.rdoEmployed = page.locator(`#q1_employed`);  
        this.txtRetired = page.locator(`label[for="q1_retired"]`);
        this.rdoRetired = page.locator(`#q1_retired`);

        //Question 2
        this.txtAgency = page.locator(`legend[id='q2']>span`);
        this.txtDepartmentOfDefense = page.locator(`label[for="q2_depDef"]`);
        this.rdoDepartmentOfDefense = page.locator(`#q2_depDef`);  
        this.txtDepartmentOfEnergy = page.locator(`label[for="q2_depEnergy"]`);
        this.rdoDepartmentOfEnengy = page.locator(`#q2_depEnergy`);
        this.txtDepartmentOfVeterans =  page.locator(`label[for="q2_depVeterans"]`);
        this.rdoDepartmentOfVeterans = page.locator(`#q2_depVeterans`);
        this.txtDepartmentOfHomelandSecurity =  page.locator(`label[for="q2_depSecurity"]`);
        this.rdoDepartmentOfHomelandSecurity = page.locator(`#q2_depSecurity`);
        this.txtDepartmentOfCommerce =  page.locator(`label[for="q2_depCommerce"]`);
        this.rdoDepartmentOfCommerce = page.locator(`#q2_depCommerce`);
        this.txtDepartmentOfEnvironmentalProtection =  page.locator(`label[for="q2_envProtection"]`);
        this.rdoDepartmentOfEnvironmentalProtection = page.locator(`#q2_envProtection`);
        this.txtDepartmentOfHealthService =  page.locator(`label[for="q2_healthServices"]`);
        this.rdoDepartmentOfHealthService = page.locator(`#q2_healthServices`);
        this.txtUSPS =  page.locator(`label[for="q2_postalService"]`);
        this.rdoUSPS = page.locator(`#q2_postalService`);
        this.txtOthers =  page.locator(`label[for="q2_other"]`);
        this.rdoOthers = page.locator(`#q2_other`);
        this.txtNotSure =  page.locator(`label[for="q2_notSure"]`);
        this.rdoNotSure = page.locator(`#q2_notSure`);
        
        //Question 3
        this.txtWhoNeedsCoverage = page.locator(`legend[id='q3']>span`);
        this.txtSelfOnly = page.locator(`label[for="q3_self"]`);
        this.rdoSelfOnly = page.locator('#q3_self')
        this.txtSelfAndOne = page.locator(`label[for="q3_plus_one"]`);
        this.rodSelfAndOne = page.locator('#q3_plus_one')
        this.txtFamily = page.locator(`label[for="q3_family"]`);
        this.rdoFamily = page.locator('#q3_family');

        //Glossary Section
        this.txtKeepInMind = page.getByRole('heading', { name: 'Keep in mind' });
        this.txtMessage = page.getByText('As you answer the following');


    }



    async getAllPageDetails(){
        let q1Group= await this.page.$$(`fieldset`);
        // console.log(q1Group.length)
        // console.log( await this.page.locator(`div[aria-labelledby="q1"]`))        
        // await q1Group.nth(1).click()

        // q1Group.forEach(async ele=>{
        //     await ele.innerText();
        // })

        // (await this.page.locator(`div[role="radio"]`)).nth(1).check();
        // // await this.page.getByRole('radio', {name: 'I am employed'}).check();

        // console.log(await this.page.locator(`fieldset`).nth(2).innerHTML())

        // await expect(this.page.locator(`fieldset`).nth(2)).toHaveText(['Who needs healthcare coverage in your household?', 'banana', 'orange'])
        await this.page.locator(`fieldset`).click()


    }

    async assertEyeBrow(){
        await expect.soft(this.txtEyeBrow,`AskBlue EyeBrow`).toBeVisible()
        await expect.soft(this.txtEyeBrow, `AskBlue EyeBrow`).toHaveText(`AskBlue FEP Medical Plan Finder`)
    }

    async assertHeroHeader(){
        await expect.soft(this.txtHeader1,`Hero Header 1`).toBeVisible()
        await expect.soft(this.txtHeader1, `Hero Header 1`).toHaveText(`First, tell us a little`)
        await expect.soft(this.txtHeader2,`Hero Header 2`).toBeVisible()
        await expect.soft(this.txtHeader2, `Hero Header 2`).toHaveText(`about yourself.`)
        await expect.soft(this.txtHeader3,`Secondary Header`).toBeVisible()
        await expect.soft(this.txtHeader3, `Secondary Header`).toHaveText(`If you are a dependent, please answer these questions as though you are the primary contract holder.`)

    }

    // async assertQuestionsSection(){
    //     await expect.soft(this.secQuestions,`Questions Section`).toBeVisible()
    //     await expect.soft(this.secQuestions, `Questions Section`).toHaveText(`First, tell us a little`)
    // }

    async assertQuestionSection(){
        await expect.soft(this.txtEmploymentStatus, 'Question on Employment status text check').toHaveText(`Are you currently employed or retired?`)
        await expect.soft(this.txtEmployed, 'I\'m employed text check').toHaveText(`I'm employed`)
        await expect.soft(this.rdoEmployed, 'I\m employed radio button should be visible and enabled').toBeVisible()
        await expect.soft(this.txtRetired, 'I\'m retired text check').toHaveText(`I'm retired`)
        await expect.soft(this.rdoRetired, 'Retired radio button should be visible and enabled').toBeChecked({checked:false})

        await expect.soft(this.txtAgency, 'Federal Agency Question text check').toHaveText(`Tell us the federal agency you're currently working for or retired from.`)
        await expect.soft(this.txtDepartmentOfDefense, 'Department of Defense text check').toHaveText(`Department of Defense`)
        await expect.soft(this.rdoDepartmentOfDefense, 'Department of Defense radio button should be visible and enabled').toBeVisible()

        await expect.soft(this.txtDepartmentOfEnergy, 'Department of Energy text check').toHaveText(`Department of Energy`)
        await expect.soft(this.rdoDepartmentOfEnengy, 'Department of Energy radio button should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtDepartmentOfVeterans, 'Department of Verterans text check').toHaveText(`Department of Veterans Affairs`)
        await expect.soft(this.rdoDepartmentOfVeterans, 'Department of Veterans radio button should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtDepartmentOfHomelandSecurity, 'Department of Homeland Security text check').toHaveText(`Department of Homeland Security`)
        await expect.soft(this.rdoDepartmentOfHomelandSecurity, 'Department of Homeland Security radio button should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtDepartmentOfCommerce, 'Department of Commerce text check.').toHaveText(`Department of Commerce`)
        await expect.soft(this.rdoDepartmentOfCommerce, 'Department of Commerce radio button should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtDepartmentOfEnvironmentalProtection, 'Environmental Protection text check.').toHaveText(`Environmental Protection Agency`)
        await expect.soft(this.rdoDepartmentOfEnvironmentalProtection, 'Department of Environment Protection radio button should be visible and enabled.').toBeVisible()

        await expect.soft(this.txtDepartmentOfHealthService, 'Heallth and Human Service text check.').toHaveText(`Health and Human Services`)
        await expect.soft(this.rdoDepartmentOfHealthService, 'Health and Human Service radio button should be visible and enabled.').toBeVisible()

        await expect.soft(this.txtUSPS,'U.S. Postal Service text check.').toHaveText(`U.S. Postal Service`)
        await expect.soft(this.rdoUSPS, 'U.S. Postal Service radio button should be visible and enabled.').toBeVisible()

        await expect.soft(this.txtOthers, 'Others option should text check.').toHaveText(`Other`)
        await expect.soft(this.rdoOthers, 'Others radio button should be visible and enabled.').toBeVisible()

        await expect.soft(this.txtNotSure, 'I\'m not sure option text check.').toHaveText(`I'm Not Sure`);
        await expect.soft(this.rdoNotSure, 'I\'m not sure radio button should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtWhoNeedsCoverage, 'Who needs coverage text check').toHaveText(`Who needs health care coverage in your household?`)
        await expect.soft(this.txtSelfOnly, 'Self Only text check.').toHaveText(`Only I need health care coverage.`);
        await expect.soft(this.rdoSelfOnly, 'Self Only radio button should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtSelfAndOne, 'Self+1 text check.').toHaveText(`One other person and I need health care coverage.`);
        await expect.soft(this.rodSelfAndOne, 'Self+1 radio button should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtFamily, 'Family text check.').toHaveText(`My family and I need health care coverage.`);
        await expect.soft(this.rdoFamily, 'Family radio button should be visible and enabled.').toBeVisible();
    }

    async assertGlossarySection(){
        await expect.soft(this.txtKeepInMind, 'Glossary Heading text check').toHaveText("Keep in mind");
        await expect.soft(this.txtMessage, 'Glossary Message text check').toHaveText('As you answer the following questions, please be sure to keep your current and future needs in mind.')
    }




}