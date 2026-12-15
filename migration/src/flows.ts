/**
 * Wizard step flows used by snapshot.ts. The sites are multi-step wizards with no links between
 * steps, so link crawling alone only finds the home page. Each variant starts from the base URL;
 * after every step the runner waits for the page to settle and captures that state.
 *
 * The page objects under pageobjects/ call test.step() and only work inside the Playwright test
 * runner, so these flows use plain locators and read their labels from test-data/<site>.content.json
 * (the same source the specs use), which keeps wording in one place.
 */
import type { Page } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

export type Step = { name: string; run: (page: Page) => Promise<void> };
export type Variant = { name: string; steps: Step[] };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const loadContent = (site: string) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, `../../test-data/${site}.content.json`), 'utf8'));

const ZIP = '22202';

function dentalVariants(): Variant[] {
  const c = loadContent('dental');
  const scale = (page: Page, legend: RegExp, score: number) => {
    const labels = [c.dentalCosts.scale.stronglyDisagree, c.dentalCosts.scale.disagree, c.dentalCosts.scale.moderatelyDisagree,
      c.dentalCosts.scale.neutral, c.dentalCosts.scale.slightlyAgree, c.dentalCosts.scale.agree, c.dentalCosts.scale.stronglyAgree];
    const group = page.locator('legend', { hasText: legend }).locator('xpath=following-sibling::*[1]');
    // Self Only words the scale points; Self+1/Family number them 1-7.
    return group.getByRole('radio', { name: labels[score - 1], exact: true }).or(group.getByRole('radio', { name: String(score), exact: true }));
  };
  const higher = /rather pay a higher premium to cover any unexpected dental needs/;
  const flex = /the flexibility of seeing an out-of-network dentist/;
  const next = (page: Page) => page.getByRole('button', { name: c.common.nextButton }).click();
  const getStarted = (page: Page) => page.getByRole('button', { name: c.welcome.getStartedButton }).click();
  const radio = (page: Page, name: string) => page.getByRole('radio', { name }).check();
  const awaitResults = (page: Page) => page.getByText('Bi-weekly').first().waitFor({ timeout: 20000 }).catch(() => {});

  const member: Step[] = [
    { name: 'intro-member', run: p => p.getByRole('button', { name: c.welcome.planButtons.member }).click() },
    { name: 'about-you', run: getStarted },
    { name: 'about-you-answered', run: async p => {
        await radio(p, c.aboutYou.employmentStatus.federalEmployee);
        await p.getByRole('textbox').fill(ZIP);
        await radio(p, c.aboutYou.coverage.selfOnly);
    } },
    { name: 'future-needs', run: next },
    { name: 'dental-costs', run: async p => { await p.getByRole('checkbox', { name: c.futureNeeds.noneOfTheAbove }).check(); await next(p); } },
    { name: 'orthodontics', run: async p => {
        await radio(p, c.dentalCosts.planPreference.lowerPremiumAnnualMax);
        await scale(p, higher, 1).click();
        await scale(p, flex, 1).click();
        await next(p);
    } },
    { name: 'results', run: async p => { await radio(p, c.orthodontics.lowerPremium); await next(p); await awaitResults(p); } },
  ];

  // Second path through the wizard so the recommendation/rates states for a different coverage
  // tier and different answers are in the baseline too.
  const familyHigh: Step[] = [
    { name: 'intro-member', run: p => p.getByRole('button', { name: c.welcome.planButtons.member }).click() },
    { name: 'about-you', run: getStarted },
    { name: 'future-needs', run: async p => {
        await radio(p, c.aboutYou.employmentStatus.federalEmployee);
        await p.getByRole('textbox').fill(ZIP);
        await radio(p, c.aboutYou.coverage.family);
        await next(p);
    } },
    { name: 'dental-costs', run: async p => { await p.getByRole('checkbox', { name: c.futureNeeds.orthodonticServices }).check(); await next(p); } },
    { name: 'orthodontics', run: async p => {
        await radio(p, c.dentalCosts.planPreference.higherPremiumUnlimited);
        await scale(p, higher, 7).click();
        await scale(p, flex, 7).click();
        await next(p);
    } },
    { name: 'results', run: async p => { await radio(p, c.orthodontics.higherPremium); await next(p); await awaitResults(p); } },
  ];

  const nonMember: Step[] = [
    { name: 'intro-non-member', run: p => p.getByRole('button', { name: c.welcome.planButtons.notAMember }).click() },
    { name: 'about-you', run: getStarted },
  ];

  return [
    { name: 'member-self-lower', steps: member },
    { name: 'member-family-higher', steps: familyHigh },
    { name: 'non-member', steps: nonMember },
  ];
}

function visionVariants(): Variant[] {
  const c = loadContent('vision');
  const next = (page: Page) => page.getByRole('button', { name: c.common.nextButton }).click();
  const getStarted = (page: Page) => page.getByRole('button', { name: c.welcome.getStartedButton }).click();
  const radio = (page: Page, name: string) => page.getByRole('radio', { name }).check();
  const scale = (page: Page, score: number) => {
    const s = c.visionCosts.scale;
    const labels = [s.stronglyDisagree, s.disagree, s.moderatelyDisagree, s.neutral, s.slightlyAgree, s.agree, s.stronglyAgree];
    // Self Only words the scale points; Self+1/Family number them 1-7.
    return page.getByRole('radio', { name: labels[score - 1], exact: true }).or(page.getByRole('radio', { name: String(score), exact: true }));
  };
  const awaitResults = (page: Page) => page.getByText('Bi-weekly').first().waitFor({ timeout: 20000 }).catch(() => {});
  const intro = { name: 'intro-member', run: (p: Page) => p.getByRole('button', { name: c.welcome.planButtons.member }).click() };
  const aboutYou = { name: 'about-you', run: getStarted };

  const selfLower: Step[] = [
    intro, aboutYou,
    { name: 'about-you-answered', run: async p => {
        await radio(p, c.aboutYou.employmentStatus.federalEmployee);
        await radio(p, c.aboutYou.coverage.selfOnly);
    } },
    { name: 'future-needs', run: next },
    { name: 'frames-and-lenses', run: async p => { await p.getByRole('checkbox', { name: c.futureNeeds.noneOfTheAbove }).check(); await next(p); } },
    { name: 'contact-lenses', run: async p => {
        await radio(p, c.framesAndLenses.framesPreference.lowerPremiumLowerAllowance);
        await radio(p, c.framesAndLenses.specialtyLensPreference.higherCopaysLowerPremium);
        await next(p);
    } },
    { name: 'vision-costs', run: async p => {
        await radio(p, c.contactLenses.contactLensPreference.lowerAllowanceLowerPremium);
        await radio(p, c.contactLenses.specialtyContactLensPreference.noCoverageLowerPremium);
        await next(p);
    } },
    { name: 'results', run: async p => { await scale(p, 1).click(); await next(p); await awaitResults(p); } },
  ];

  // Family coverage with every future need ticked, so the higher-tier questions and results show up.
  const familyHigher: Step[] = [
    intro, aboutYou,
    { name: 'future-needs', run: async p => {
        await radio(p, c.aboutYou.employmentStatus.federalEmployee);
        await radio(p, c.aboutYou.coverage.family);
        await next(p);
    } },
    { name: 'frames-and-lenses', run: async p => {
        await p.getByRole('checkbox', { name: c.futureNeeds.specialtyContactLenses }).check();
        await p.getByRole('checkbox', { name: c.futureNeeds.specialtyLensTreatments }).check();
        await next(p);
    } },
    { name: 'contact-lenses', run: async p => {
        await radio(p, c.framesAndLenses.framesPreference.higherPremiumHigherAllowance);
        await radio(p, c.framesAndLenses.specialtyLensPreference.lowerCopaysHigherPremium);
        await next(p);
    } },
    { name: 'vision-costs', run: async p => {
        await radio(p, c.contactLenses.contactLensPreference.higherAllowanceHigherPremium);
        await radio(p, c.contactLenses.specialtyContactLensPreference.allowanceAndDiscountsHigherPremium);
        await next(p);
    } },
    { name: 'results', run: async p => { await scale(p, 7).click(); await next(p); await awaitResults(p); } },
  ];

  const nonMember: Step[] = [
    { name: 'intro-non-member', run: p => p.getByRole('button', { name: c.welcome.planButtons.notAMember }).click() },
    aboutYou,
  ];

  return [
    { name: 'member-self-lower', steps: selfLower },
    { name: 'member-family-higher', steps: familyHigher },
    { name: 'non-member', steps: nonMember },
  ];
}

function medicalVariants(): Variant[] {
  const c = loadContent('medical');
  const exact = (t: string) => new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
  const next = (page: Page) => page.getByRole('button', { name: c.common.nextButton }).click();
  const radio = (page: Page, name: string | RegExp) => page.getByRole('radio', { name }).check();
  // Welcome options are clickable divs matched by their exact text, then "Continue".
  const welcomeChoice = (text: string) => async (p: Page) => {
    await p.locator('div').filter({ hasText: exact(text) }).click();
    await p.getByRole('button', { name: c.welcome.continueButton }).click();
  };
  const letsGetStarted = (p: Page) => p.getByRole('button', { name: c.intro.letsGetStarted }).click();
  const awaitResults = (p: Page) => p.locator('h1').filter({ hasText: /recommend|FEP Blue/i }).first().waitFor({ timeout: 20000 }).catch(() => {});

  type Who = { program: 'fehb' | 'pshb'; employed: boolean; medicare: boolean; specialty: boolean; budget: 'noDeductible' | 'lowestPremiums' };
  const member = (w: Who): Step[] => [
    { name: 'intro-member', run: welcomeChoice(c.welcome.planButtons.blueStandard) },
    { name: 'about-you', run: letsGetStarted },
    { name: 'health-needs', run: async p => {
        await radio(p, w.program === 'pshb' ? c.aboutYou.program.pshb : c.aboutYou.program.fehb);
        await radio(p, w.employed ? c.aboutYou.employmentStatus.employed : c.aboutYou.employmentStatus.retired);
        // Federal employees get an agency question; the design's example is Department of Energy.
        const agency = p.getByRole('radio', { name: c.aboutYou.agency.departmentOfEnergy });
        if (await agency.isVisible()) await agency.check();
        await radio(p, c.aboutYou.coverage.selfAndOne);
        await next(p);
    } },
    { name: 'upcoming-care', run: async p => {
        await p.getByRole('radiogroup', { name: /enroll in Medicare/ }).getByRole('radio', { name: w.medicare ? 'Yes' : c.healthNeeds.enrolledNo }).check();
        await p.getByRole('radiogroup', { name: /chronic condition/ }).getByRole('radio', { name: c.healthNeeds.chronicConditionNo, exact: true }).check();
        await next(p);
    } },
    { name: 'medication-needs', run: async p => {
        await p.getByRole('radiogroup', { name: /more than 10 times/ }).getByRole('radio').last().check();
        await p.getByRole('radiogroup', { name: /surger/ }).getByRole('radio').last().check();
        await p.getByRole('radiogroup', { name: /giv(e|ing) birth/ }).getByRole('radio').last().check();
        await next(p);
    } },
    { name: 'provider-preferences', run: async p => {
        await radio(p, /prefer to use generic drugs/);
        const specialty = p.getByRole('radiogroup', { name: /specialty drugs/ }).getByRole('radio');
        await (w.specialty ? specialty.first() : specialty.last()).check();
        await next(p);
    } },
    { name: 'results', run: async p => {
        await radio(p, w.budget === 'lowestPremiums' ? /the lowest premiums possible/ : /no deductible/);
        await next(p);
        await awaitResults(p);
    } },
  ];

  const nonMember: Step[] = [
    { name: 'intro-non-member', run: welcomeChoice(c.welcome.planButtons.notAMember) },
    { name: 'about-you', run: letsGetStarted },
  ];

  return [
    { name: 'employed-fehb-standard', steps: member({ program: 'fehb', employed: true, medicare: false, specialty: true, budget: 'noDeductible' }) },
    { name: 'retired-fehb-basic', steps: member({ program: 'fehb', employed: false, medicare: true, specialty: false, budget: 'noDeductible' }) },
    { name: 'employed-fehb-focus', steps: member({ program: 'fehb', employed: true, medicare: false, specialty: false, budget: 'lowestPremiums' }) },
    { name: 'employed-pshb-basic', steps: member({ program: 'pshb', employed: true, medicare: false, specialty: false, budget: 'noDeductible' }) },
    { name: 'non-member', steps: nonMember },
  ];
}

export const flows: Record<string, () => Variant[]> = {
  dental: dentalVariants,
  vision: visionVariants,
  medical: medicalVariants,
};
