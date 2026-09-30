# Medical Plan Finder - Logic Notes

Reference for the recommendation logic and the planned Summary Page and season-banner checks.
Source: the AskBlue Medical logic chart (single sheet "AskBlue Logic", 8.28.25).

## Plan types

Three medical plans: **FEP Blue Standard®**, **FEP Blue Basic®**, **FEP Blue Focus®**.
String constants live in `test-data/medical.content.json` under `recommendation`:
`standardOption` / `basicOption` / `focusOption`.

## Program types

Two federal benefit programs, independent of plan and tier:
- **FEHB** - Federal Employees Health Benefits
- **PSHB** - Postal Service Health Benefits

Selected through the "Program" question in `pageobjects/medical/aboutyou.section.ts`
(`rdoFederalEmployeesHealth` / `rdoPostalServiceHealth`).

## Coverage tiers

Self Only / Self+1 / Family - `aboutyou.section.ts` (`rdoSelfOnly` / `rodSelfAndOne` / `rdoFamily`).

## Recommendation logic (Standard / Basic / Focus) - implemented

Decoded from the chart, implemented, and verified against the live site
(`https://askblue.fepblue.org/`). All 24 medical tests pass
(`npx playwright test --project=medical`).

Files involved:
- `pageobjects/medical/aboutyou.section.ts` - `answerAsFederalEmployeeDoDSelfOnly()`
- `pageobjects/medical/healthneeds.page.ts` - `selectMedicareYes/No/Unsure()`,
  `selectChronicConditionFrequent/AsNeeded/No()`
- `pageobjects/medical/upcomingcare.page.ts` - `selectSeeingSpecialistYes/No()`,
  `selectUpcomingProcedureYes/No()`, `selectGivingBirthYes/ART/No()`
- `pageobjects/medical/medicationneeds.page.ts` - `selectBrandNameDrugs/GenericDrugs()`,
  `selectSpecialtyDrugsYes/No()`
- `pageobjects/medical/providerpreferences.page.ts` - `selectNoDeductible()`,
  `selectLowestPremiums()`, `selectFlexibilityToSeeProviders()`
- `test-data/medical.content.json` - `recommendation.standardOption/basicOption/focusOption`
- `tests/medical/logic.spec.ts` - 13 recommendation-logic tests

### Findings (chart vs. live site - the live site is the reference)

1. Baseline (no triggers) = **FEP Blue Basic®**.
2. Upgrades to **Standard** on any of: specialty drugs; chronic condition with
   frequent visits; brand-name preference + specialty drugs; Medicare
   enrolled/planning + frequent-visit chronic condition; frequent-visit
   chronic condition + specialty drugs; giving birth + "predictable
   costs/no deductible" budget preference; frequent-visit chronic condition
   even when every other signal is "No" and budget is "lowest premium"
   (chronic-frequent outranks the lowest-premium downgrade).
3. Downgrades to **Focus** only when: not enrolled/planning Medicare, every
   other need is "No", AND budget preference is "lowest premium". The same
   combination with Medicare enrollment stays at **Basic**.
4. The chart's annotation "everyone defaults to Basic unless..." is
   misleading: the true baseline depends on the budget-preference answer too.
   "Flexibility to see in/out-of-network providers" is itself a standalone
   Standard-tier trigger.
5. "Predictable costs/no deductible" is neutral alone but, combined with
   giving birth, is also a Standard-tier trigger. A bare "giving birth ->
   Basic" test is therefore not reachable with that budget answer; the only
   budget answer that produces Basic for giving birth is "lowest premium"
   (the test kept in the suite).

### Possible follow-ups

- More cases in `tests/medical/logic.spec.ts`.
- Verbiage assertions in `healthneeds.page.ts`, `upcomingcare.page.ts`,
  `medicationneeds.page.ts` and `providerpreferences.page.ts`, which currently
  only have locators and selection methods (no `assert*` verbiage checks like
  `aboutyou.section.ts`).

## Summary Page logic

Rules:

1. **Rate** depends on **Program (FEHB/PSHB) x Plan (Standard/Basic/Focus) x
   Coverage tier (Self/Self+1/Family)** - 18 independent combinations. FEHB and
   PSHB rates differ even for the same plan and tier.
2. **Retirement status**: Employed vs. Retired. "Retired or retiring within
   6 months" is a single condition and maps onto the existing "Retired"
   answer in `aboutyou.section.ts` (`rdoRetired`).
3. **Medicare enrollment** is binary: Yes vs. (No or Unsure, both treated as
   No). Part A vs. Part B does not matter for any outcome.
4. When **Retired AND Medicare = Yes**, the Summary Page additionally shows:
   - different rate figures
   - a different disclaimer message
   - extra tables that are otherwise hidden entirely
   This does not add a fourth dimension to the 18-combination rate matrix in
   `test-data/medical.rates.json`; it is a separate mechanism (extra table
   content and disclaimer swap) layered on top.

### Rate data file

`test-data/medical.rates.json` has this shape (values are `null` placeholders until the
real rate chart is filled in):

```json
{
  "fehb": {
    "standardOption": { "selfOnly": null, "selfAndOne": null, "family": null },
    "basicOption":    { "selfOnly": null, "selfAndOne": null, "family": null },
    "focusOption":    { "selfOnly": null, "selfAndOne": null, "family": null }
  },
  "pshb": {
    "standardOption": { "selfOnly": null, "selfAndOne": null, "family": null },
    "basicOption":    { "selfOnly": null, "selfAndOne": null, "family": null },
    "focusOption":    { "selfOnly": null, "selfAndOne": null, "family": null }
  }
}
```

Key names (`selfOnly`/`selfAndOne`/`family`, `standardOption`/`basicOption`/
`focusOption`) match the keys used in `medical.content.json`.

### Plan codes

The Summary Page also displays the plan **code** for each Program x Plan x Tier
combination (same 18-combination shape), verified alongside the rate. The values belong in
`test-data/medical.rates.json` (or a sibling file) as an extra field per combination, for
example `{ "selfOnly": { "rate": null, "planCode": null }, ... }`.

### Still to specify

- Exact disclaimer text for the retired + Medicare case, and the baseline
  disclaimer to contrast it with.
- What the "extra tables" contain (structure, columns, content).
- Where the retired + Medicare rate figures come from (a separate lookup such
  as a Medicare wraparound premium table, or a recalculation of the base rate).
- The rate and plan code values themselves.

## Open Season / Closed Season banner

There are two enrollment periods, **Open Season** and **Closed Season**. A banner
reflects which one is active:

- Open Season: banner says enrollment is open (exact copy TBD).
- Closed Season: banner says enrollment is closed (exact copy TBD).

The active season is determined by date:

- **Open Season**: starts the **2nd Monday of November**, ends the
  **2nd Monday of December** (recurs annually; not a fixed calendar date).
- **Closed Season**: everything outside that window (2nd Monday of December
  through the following 2nd Monday of November).

Still to confirm:
- Whether the Open Season end date (2nd Monday of December) is inclusive or
  exclusive.
- Exact banner copy for each state.
- Banner placement, and whether it is per plan or global across
  medical/dental/vision.

The banner needs its own **separate** test (not folded into an existing page's
certification test), for example `tests/<plan>/openseason.spec.ts` with its own tag,
covering the Open Season and Closed Season states as distinct cases.

## Repo layout

- Three independent "plan finder" sites share one Playwright config:
  `tests/medical`, `tests/dental`, `tests/vision`, each with matching
  `pageobjects/<plan>/`, `fixtures/<plan>.fixture.ts`,
  `test-data/<plan>.content.json`. Run one in isolation with
  `npx playwright test --project=medical` (or `dental`/`vision`).
- `tests/vision/logic.spec.ts` is the reference pattern for isolated-trigger
  recommendation-logic tests; the medical suite follows the same style.
