import { test, expect } from "../../fixtures/medical.fixture"
import content from "../../test-data/medical.content.json"
import { pressKey } from "../../pageobjects/base.page"

/**
 * Regression tests for AskBlue Medical defects raised in JIRA (project ASKB).
 * One test per defect; the title starts with the JIRA key and every test is
 * tagged '@Regression' plus its own '@ASKB-<n>' so it can be run on its own:
 *
 *   npx playwright test --project=medical --grep @ASKB-184
 *
 * defects/defect-test-map.csv tracks which defect lives where and why.
 */

const tags = (key: string) => ({ tag: ['@Regression', `@${key}`, '@Medical'] });

test('ASKB-101 Summary shows Medicare context for an "Unsure" Medicare answer', tags('ASKB-101'), async ({
    aboutyouPageMember, healthNeedsPage, upcomingCarePage, medicationNeedsPage, providerPreferencesPage, resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareUnsure();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();

    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();

    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    // The bare word "Unsure" told the user nothing; it has to say what they were unsure about.
    const currentNeeds = resultsPage.responseTile('Current Needs');
    await expect(currentNeeds.getByRole('listitem').first(), 'Medicare answer should mention Medicare, not just "Unsure".').toContainText(/medicare/i);
});

test('ASKB-103 Future Needs asks a self-only birth question when coverage is self only', tags('ASKB-103'), async ({
    aboutyouPageMember, healthNeedsPage, upcomingCarePage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();

    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();

    await expect(upcomingCarePage.txtGivingBirthQuestion, 'Self-only birth question should be shown.').toBeVisible();
    await expect(upcomingCarePage.page.getByText(/you or your partner/i), 'Partner wording is for Self+1/Family only.').toHaveCount(0);
});

test('ASKB-104 Plan Overview / Cost Options tabs do not flip when the active tab is clicked again', tags('ASKB-104'), async ({
    aboutyouPageMember, healthNeedsPage, upcomingCarePage, medicationNeedsPage, providerPreferencesPage, resultsPage,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();
    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();
    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();
    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();
    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();

    await expect(resultsPage.tabPlanOverview, 'Plan Overview is the default tab.').toHaveClass(/active/);

    await resultsPage.click(resultsPage.tabPlanOverview);
    await expect(resultsPage.tabPlanOverview, 'Clicking the active Plan Overview tab must keep it selected.').toHaveClass(/active/);
    await expect(resultsPage.tabCostOptions).not.toHaveClass(/active/);

    await resultsPage.click(resultsPage.tabCostOptions);
    await expect(resultsPage.tabCostOptions).toHaveClass(/active/);
    await resultsPage.click(resultsPage.tabCostOptions);
    await expect(resultsPage.tabCostOptions, 'Clicking the active Cost Options tab must keep it selected.').toHaveClass(/active/);
    await expect(resultsPage.tabPlanOverview).not.toHaveClass(/active/);

    // Issue 2: no hand cursor on hover.
    await expect.soft(resultsPage.tabPlanOverview, 'Tabs should show a pointer cursor.').toHaveCSS('cursor', 'pointer');
    await expect.soft(resultsPage.tabCostOptions, 'Tabs should show a pointer cursor.').toHaveCSS('cursor', 'pointer');
});

test('ASKB-119 Lowest-premium, no-needs answers recommend FEP Blue Focus', tags('ASKB-119'), async ({
    aboutyouPageMember, healthNeedsPage, upcomingCarePage, medicationNeedsPage, providerPreferencesPage, resultsPage,
}) => {
    // ASKB-119 asked for the recommendation logic to be re-confirmed with the business.
    // The full rule set is covered by logic.spec.ts (@RecommendationFlow); this guards
    // the Focus downgrade path that was retested on 10/19/2025.
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();
    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();
    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();
    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();
    await providerPreferencesPage.selectLowestPremiums();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.focusOption);
});

test('ASKB-120 Welcome page options can be selected with the keyboard', tags('ASKB-120'), async ({ welcomePage, page }) => {
    // Tab to "Skip to Main Content" and follow it - focus should land on the first option.
    await pressKey(page, 'Tab');
    await pressKey(page, 'Enter');
    await expect(page.getByRole('radio').first(), 'Skip link should focus the first option.').toBeFocused();

    // Arrow keys select. (Space currently does not - see Notes for ASKB-120 in defect-test-map.csv.)
    await pressKey(page, 'ArrowDown');

    await expect(page.getByRole('radio', { checked: true }), 'An option should be selected via the keyboard.').toHaveCount(1);
    await expect(welcomePage.btnContinue).toBeEnabled();
});

test('ASKB-180 Editing Current Needs locks later steps until the flow is completed again', tags('ASKB-180'), async ({
    aboutyouPageMember, healthNeedsPage, upcomingCarePage, medicationNeedsPage, providerPreferencesPage, resultsPage, progressBar,
}) => {
    // The original follow-up "Which statement describes ... chronic condition?" has since been
    // folded into the chronic-condition answers. What still matters: the edit round-trip must
    // not leak raw question keys (the defect showed "q_7") into the response tiles.
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();
    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();
    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();
    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();
    await providerPreferencesPage.selectLowestPremiums();
    await providerPreferencesPage.clickNext();

    await resultsPage.click(resultsPage.editLink('Current Needs'));
    await healthNeedsPage.selectChronicConditionFrequent();

    // Changing an answer must lock the later steps, so the Summary can't be reached early.
    await progressBar.assertStepDisabled('Future Needs');
    await progressBar.assertStepDisabled('Recommendation');

    await healthNeedsPage.clickNext();
    await upcomingCarePage.clickNext();
    await medicationNeedsPage.clickNext();
    await providerPreferencesPage.clickNext();

    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);
    await expect(resultsPage.responseTile('Current Needs'), 'No raw question keys in the response tile.').not.toContainText(/q_\d+/);
});

test('ASKB-184 Recommendation flips back from Standard after the triggering answer is undone', tags('ASKB-184'), async ({
    aboutyouPageMember, healthNeedsPage, upcomingCarePage, medicationNeedsPage, providerPreferencesPage, resultsPage, progressBar,
}) => {
    await aboutyouPageMember.answerAsFederalEmployeeDoDSelfOnly();
    await aboutyouPageMember.clickNext();
    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();
    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();
    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();
    await providerPreferencesPage.selectLowestPremiums();
    await providerPreferencesPage.clickNext();
    await resultsPage.assertRecommendedPlan(content.recommendation.focusOption);

    // Changing an answer locks the later steps, so walk back to the Summary with Next.
    const nextToSummary = async () => {
        await healthNeedsPage.clickNext();
        await upcomingCarePage.clickNext();
        await medicationNeedsPage.clickNext();
        await providerPreferencesPage.clickNext();
    };

    // Add a Standard trigger...
    await progressBar.goTo('Current Needs');
    await healthNeedsPage.selectChronicConditionFrequent();
    await nextToSummary();
    await resultsPage.assertRecommendedPlan(content.recommendation.standardOption);

    // ...then remove it again. The defect: the tool stayed "stuck" on Standard.
    await progressBar.goTo('Current Needs');
    await healthNeedsPage.selectChronicConditionNo();
    await nextToSummary();
    await expect(resultsPage.txtRecommendedPlanHeading, 'Should drop back to Blue Focus.').toContainText(content.recommendation.focusOption);
});

test('ASKB-191 Switching PSHB to FEHB while editing About You does not blank the page', tags('ASKB-191'), async ({
    page, aboutyouPageMember, healthNeedsPage, upcomingCarePage, medicationNeedsPage, providerPreferencesPage, resultsPage, progressBar,
}) => {
    const pageErrors: string[] = [];
    await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoPostalServiceHealth);
    await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoEmployed);
    await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoSelfOnly);
    await aboutyouPageMember.clickNext();
    await healthNeedsPage.selectMedicareNo();
    await healthNeedsPage.selectChronicConditionNo();
    await healthNeedsPage.clickNext();
    await upcomingCarePage.selectSeeingSpecialistNo();
    await upcomingCarePage.selectUpcomingProcedureNo();
    await upcomingCarePage.selectGivingBirthNo();
    await upcomingCarePage.clickNext();
    await medicationNeedsPage.selectGenericDrugs();
    await medicationNeedsPage.selectSpecialtyDrugsNo();
    await medicationNeedsPage.clickNext();
    await providerPreferencesPage.selectNoDeductible();
    await providerPreferencesPage.clickNext();
    await expect(resultsPage.txtRecommendedPlanHeading).toBeVisible();

    // The Summary throws "reading 'focus'" on every normal load too, so it isn't this defect.
    page.on('pageerror', e => { if (!e.message.includes("reading 'focus'")) pageErrors.push(e.message); });
    await resultsPage.click(resultsPage.editLink('About You'));
    await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoFederalEmployeesHealth);

    // FEHB needs an agency, so the later steps must lock until it's answered...
    await progressBar.assertStepDisabled('Recommendation');
    await expect(aboutyouPageMember.txtAgency, 'Still on About You, page not blank.').toBeVisible();

    // ...and once answered, the Summary must render again.
    await aboutyouPageMember.selectRadio(aboutyouPageMember.rdoDepartmentOfDefense);
    await aboutyouPageMember.clickNext();
    await healthNeedsPage.clickNext();
    await upcomingCarePage.clickNext();
    await medicationNeedsPage.clickNext();
    await providerPreferencesPage.clickNext();
    await expect(resultsPage.txtRecommendedPlanHeading, 'Summary should render after switching to FEHB.').toBeVisible();
    expect(pageErrors, 'No uncaught script errors during the PSHB -> FEHB edit.').toEqual([]);
});
