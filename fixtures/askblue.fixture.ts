import {test as base } from "@playwright/test"
import { WelcomePage } from "../pageobjects/welcome.page"
import { IntroPage } from "../pageobjects/intro.page"
import { FooterSection } from "../pageobjects/footer.section"
import { AboutYouSection } from "../pageobjects/aboutyou.section"

type AskBlueFixtures = {
    welcomePage: WelcomePage,
    introPage: IntroPage,
    footerSection: FooterSection,
    aboutyouPage: AboutYouSection,
    aboutyouPageMember:AboutYouSection,
    aboutyouPageNonMember:AboutYouSection,
    navigateAsNonMember:WelcomePage,
    navigateAsMember:WelcomePage,
    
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
    }

   

});

export {expect} from "@playwright/test"

