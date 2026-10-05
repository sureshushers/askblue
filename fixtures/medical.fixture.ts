import {test as base } from "@playwright/test"
import { WelcomePage } from "../pageobjects/medical/welcome.page"
import { IntroPage } from "../pageobjects/medical/intro.page"
import { FooterSection } from "../pageobjects/medical/footer.section"
import { AboutYouSection } from "../pageobjects/medical/aboutyou.section"
import { HealthNeedsPage } from "../pageobjects/medical/healthneeds.page"
import { UpcomingCarePage } from "../pageobjects/medical/upcomingcare.page"
import { MedicationNeedsPage } from "../pageobjects/medical/medicationneeds.page"
import { ProviderPreferencesPage } from "../pageobjects/medical/providerpreferences.page"
import { ResultsPage } from "../pageobjects/medical/results.page"
import { ProgressBarSection } from "../pageobjects/shared/progressbar.section"

type AskBlueFixtures = {
    welcomePage: WelcomePage,
    introPage: IntroPage,
    footerSection: FooterSection,
    aboutyouPage: AboutYouSection,
    aboutyouPageMember:AboutYouSection,
    aboutyouPageNonMember:AboutYouSection,
    navigateAsNonMember:WelcomePage,
    navigateAsMember:WelcomePage,
    healthNeedsPage: HealthNeedsPage,
    upcomingCarePage: UpcomingCarePage,
    medicationNeedsPage: MedicationNeedsPage,
    providerPreferencesPage: ProviderPreferencesPage,
    resultsPage: ResultsPage,
    progressBar: ProgressBarSection,

}


export const test = base.extend<AskBlueFixtures>({
    welcomePage: async({page}, use)=>{
        //Setup the welcome page fixture
        const welcomePage = new WelcomePage(page);
        await welcomePage.__init__();
        use(welcomePage);
    },
    introPage: async({page}, use)=>{
        const introPage = new IntroPage(page);
        use(introPage)
    },

    footerSection:async({page}, use)=>{
        //Setup the footer section
        const footerSection = new FooterSection(page);
        use(footerSection)
        // page.close();
    },

    aboutyouPageMember: async({page}, use)=>{
        const aboutyouPage = new AboutYouSection(page);
        const welcomePage = new WelcomePage(page);
        const introPage = new IntroPage(page)
        await welcomePage.__init__();
        await welcomePage.navigateToNextPage(true)
        await introPage.navigateToNextPage();
        await use(aboutyouPage);
        // await welcomePage.goto();
    },

    aboutyouPageNonMember: async({page}, use)=>{
        const welcomePage = new WelcomePage(page);
        const introPage = new IntroPage(page);
        const aboutyouPageNonMember = new AboutYouSection(page);
        await welcomePage.__init__();
        
        await welcomePage.navigateToNextPage(true)
        await introPage.navigateToNextPage();
        await use(aboutyouPageNonMember);
    },

    navigateAsNonMember: async({page}, use)=>{
        const welcomePage = new WelcomePage(page);
        await welcomePage.__init__();
        await welcomePage.navigateToNextPage(false)
      
        use(welcomePage);
    },

    navigateAsMember: async({page}, use)=>{
        const welcomePage = new WelcomePage(page);
        await welcomePage.__init__();
   
        await welcomePage.navigateToNextPage(true)
        use(welcomePage);
    },

    healthNeedsPage: async({page}, use)=>{
        const healthNeedsPage = new HealthNeedsPage(page);
        use(healthNeedsPage);
    },

    upcomingCarePage: async({page}, use)=>{
        const upcomingCarePage = new UpcomingCarePage(page);
        use(upcomingCarePage);
    },

    medicationNeedsPage: async({page}, use)=>{
        const medicationNeedsPage = new MedicationNeedsPage(page);
        use(medicationNeedsPage);
    },

    providerPreferencesPage: async({page}, use)=>{
        const providerPreferencesPage = new ProviderPreferencesPage(page);
        use(providerPreferencesPage);
    },

    resultsPage: async({page}, use)=>{
        const resultsPage = new ResultsPage(page);
        use(resultsPage);
    },

    progressBar: async({page}, use)=>{
        const progressBar = new ProgressBarSection(page);
        use(progressBar);
    }



});

export {expect} from "@playwright/test"

