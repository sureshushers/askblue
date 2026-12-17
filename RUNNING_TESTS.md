# Running Tests - Projects & Tags

This repo has one Playwright config (`playwright.config.ts`) shared by three
independent plan-finder sites, each defined as its own **project**:

| Project  | testDir             | baseURL (default)                         |
|----------|----------------------|--------------------------------------------|
| `medical`| `tests/medical`      | `https://askblue.fepblue.org/`             |
| `dental` | `tests/dental`       | `https://askblue.bcbsfepdental.com/`       |
| `vision` | `tests/vision`       | `https://askblue.bcbsfepvision.com/`       |

Each project's baseURL can be overridden with an env var
(`PLAYWRIGHT_MEDICAL_BASE_URL`, `PLAYWRIGHT_DENTAL_BASE_URL`,
`PLAYWRIGHT_VISION_BASE_URL`), or the shared `PLAYWRIGHT_BASE_URL` (medical
only, for backward compatibility).

## Run by project

```bash
npx playwright test --project=medical
npx playwright test --project=dental
npx playwright test --project=vision

# all three
npx playwright test
```

Add a spec path to narrow further, e.g. just the recommendation-logic suite:

```bash
npx playwright test --project=medical tests/medical/logic.spec.ts
```

Useful flags: `--headed` (watch it run in a real browser window), `--debug`
(step through), `--ui` (Playwright's interactive UI mode).

## Run by tag

Every test is tagged with `{ tag: '@SomeTag' }` in its `test(...)` call.
Use `--grep` to filter by tag (it matches against the tag string anywhere in
the test title/tags):

```bash
npx playwright test --project=medical --grep "@RecommendationFlow"
```

Use `--grep-invert` to exclude a tag instead:

```bash
npx playwright test --project=medical --grep-invert "@RecommendationFlow"
```

Combine project + tag to scope tightly, e.g. "all Standard/Basic/Focus
recommendation-logic tests in Medical only":

```bash
npx playwright test --project=medical --grep "@RecommendationFlow"
```

(There isn't a separate `@StandardOption`/`@BasicOption`/`@FocusOption` tag
per plan tier today - all recommendation-logic tests share the single
`@RecommendationFlow` tag. If you want to filter down to just the
Standard-tier cases specifically, match on the test title instead:)

```bash
npx playwright test --project=medical --grep "Standard,"
```

(Titles in `tests/medical/logic.spec.ts` follow the pattern
`Recommendation Flow - <Tier>, <trigger description>`, so grepping on the
tier name after the comma works today but is a bit fragile - see "Future:
per-tier tags" below.)

### Tags currently in use

| Tag                                    | Where                                    |
|-----------------------------------------|-------------------------------------------|
| `@WelcomePage`                          | medical, vision (welcome page checks)     |
| `@IntroPage-Member` / `@IntroPage-NonMember` | medical (intro page checks)          |
| `@AboutYouPageHeader` / `@AboutYouPageQuestionsSection` | medical              |
| `@NonMemberNavigation`                  | medical                                   |
| `@CurrentNeedsPageQuestionsSection`     | medical                                   |
| `@FutureNeedsPageQuestionsSection`      | medical, vision, dental                   |
| `@PrescriptionsPageQuestionsSection`    | medical                                   |
| `@BudgetPageQuestionsSection`           | medical                                   |
| `@FramesAndLensesPageQuestionsSection`  | vision                                    |
| `@ContactLensesPageQuestionsSection`    | vision                                    |
| `@VisionCostsPageQuestionsSection`      | vision                                    |
| `@DentalCostsPageQuestionsSection`      | dental                                    |
| `@OrthodonticsPageQuestionsSection`     | dental                                    |
| `@RecommendationFlow`                   | medical, vision (full recommendation-logic suites) |
| `@RecommendationPageLinks`              | (results page link checks)                |

Run `grep -rhoE "tag:\s*['\"]@[A-Za-z0-9_-]+['\"]" tests/` to regenerate this
list if tags change.

## Future: per-tier tags (not done yet)

If you want `--grep "@StandardOption"` to work directly (e.g. for a
natural-language test runner - see `MEDICAL_LOGIC_NOTES.md`), the
recommendation-logic tests need a second tag added alongside
`@RecommendationFlow`, e.g.:

```ts
test('Recommendation Flow - Standard, takes specialty drugs',
  { tag: ['@RecommendationFlow', '@StandardOption'] }, async ({ ... }) => { ... });
```

This hasn't been done - flagging it here so it's a quick follow-up rather
than a rediscovery.

## Defect regression tests

Each JIRA defect (project `ASKB`) gets its own test in
`tests/<site>/defects.spec.ts`, titled with its key and tagged
`@Regression` + `@ASKB-<n>` + the site (`@Medical`/`@Dental`/`@Vision`):

```bash
npx playwright test --grep @Regression          # every defect test, all sites
npx playwright test --grep @ASKB-184            # one defect
npx playwright test --project=vision --grep @Regression
```

`defects/defect-test-map.csv` lists all 116 defects with where each one is
covered (or why it isn't yet). Visual/Figma defects are parked in
`defects/visual-defects.md`.

## 2027 results PDF vs Figma (DSN-42)

`tests/medical/designPdf2027.spec.ts` checks the downloaded results PDF against
the Figma "Print PDF" frames - one test per frame (plan x member type x
Open/Closed Season, 22 for medical), tagged `@DesignPdf` + `@DSN-42`. Dental and
vision (4 frames each: plan x season) are DSN-42 in their `design2027.spec.ts`,
with expected content in `test-data/design2027/pdf/<site>.json`.
Expected content is in `test-data/design2027/pdf/medical.json`; premiums and
enrollment codes come from `test-data/medical.rates.json`.

```bash
# live: runs the flow for each frame and downloads the PDF (current season only)
npx playwright test --project=medical --grep @DesignPdf

# files: check PDFs you already have, named <dir>/medical/<frame>.pdf,
# e.g. "pdfs/medical/Basic_Retired PSHB_CLOSED.pdf"
PDF_DESIGN_DIR=./pdfs npx playwright test --project=medical --grep @DesignPdf

# all three sites (files go in pdfs/<site>/<frame>.pdf, e.g. "pdfs/vision/High Option_CLOSED.pdf")
PDF_DESIGN_DIR=./pdfs npx playwright test --grep @DesignPdf
```

Mistakes in the Figma frames themselves are listed in
`defects/design2027-pdf-defects.md`.

## Design sources: Figma + PageProof

The 2027 design checks treat both Figma and PageProof as the source of truth
(vision uses `Vision_Components_AskBluePlan_8.25.26.pdf` from PageProof). In
`test-data/design2027/*.json`, an expected string written as
`{ "figma": "...", "pageproof": "..." }` is one the two sources word
differently: the site passes if it matches either, and the HTML report shows
which one under the test's `design-source` annotations. To check against one
source only:

```bash
DESIGN_SOURCE=figma     npx playwright test --project=vision --grep @Design2027
DESIGN_SOURCE=pageproof npx playwright test --project=vision --grep @Design2027
```

Open conflicts: `defects/design2027-source-conflicts.md`.

## Page object actions (BasePage)

Every page object and section extends `pageobjects/base.page.ts`. Use its
actions instead of calling `.click()` / `.fill()` on locators, so each action is
a readable step in the HTML report and trace:

| Call | Step in the report |
|------|--------------------|
| `await this.click(this.btnNext)` | User clicks on the "Next" button |
| `await this.selectRadio(this.rdoSelfAndOne)` | User selects the "Self + One" radio button |
| `await this.check(this.chkDoNotLiveInUS)` | User checks the "I do not live in the U.S." checkbox |
| `await this.typeText(this.txtZipCode, '60611')` | User types "60611" into the "ZIP Code" field |
| `await this.selectOption(this.ddlAgency, 'Energy')` | User selects "Energy" from the "Agency" dropdown |

The element's name and type come from the locator (`getByRole('radio', { name })`
etc.). For a locator without an accessible name, add `.describe('ZIP Code')` where
it is defined, or pass a name: `this.click(locator, 'the first question group')`.
Tests can call the same actions on a page object, e.g.
`await aboutYou.selectRadio(aboutYou.rdoSelfOnly)`.

## Test dashboard

**Hosted** (askblue-test-reports.vercel.app, sign-in required): run history with
each run's HTML report, and Run buttons that start GitHub Actions runs - the full
suite, one site, a tag group (2027 design, Results PDF vs Figma, Regression...),
one file or one test. Deployed by the workflow's publish step on every push to
main (pushes to master don't run CI).

**Local** - same page, but runs on this computer:

```bash
npm run dashboard            # http://localhost:4173  (PORT=5000 to change)
```

No sign-in (it only listens on 127.0.0.1). While a run is going, each running
test's Run button shows a spinner and is disabled; finished tests show ✓/✗.
Reports are kept in `.dashboard/runs/` (git-ignored). Restart the command after
pulling dashboard changes.

## Baseline & AWS migration validation

Captures what each tool looks like **on-prem** (screenshots + header/footer/image/link inventory), then re-runs the same
suite against **AWS** and reports every difference. Separate Playwright projects: `baseline-medical`, `baseline-dental`,
`baseline-vision` (tests in `tests/baseline/<site>/`). They are opt-in: a plain `npx playwright test` still runs only the
regression suite.

### What is captured

| Tool    | Pages |
|---------|-------|
| Medical | wizard pages once each (Welcome, Intro, About You, Health Needs, Upcoming Care, Medications, Budget); Summary for **Standard / Basic / Focus (FBF)** x **Open / Closed Season** (employed); Summary for **retired + Medicare** (monthly rates) Standard / Basic x Open / Closed; the Cost Options tab |
| Dental  | wizard pages once each; Summary for **Standard / High** x Open / Closed |
| Vision  | wizard pages once each; Summary for **Standard / High** x Open / Closed |

Screenshots are per plan, not per member/non-member. Open/Closed Season is forced by pinning the browser date
(`setSeason` in `utils/flow.ts`), so both banners can be captured on any day.

Each page also gets: header/step-navigation and footer checks, every image loaded with an `alt` attribute, every external
link and PDF requested (HTTP < 400), `tel:`/`mailto:` present, no uncaught page errors, and an inventory file
`baselines/<project>/<capture>/<page>.inventory.json` that AWS runs are diffed against (AskBlue hostnames are normalised, so
on-prem and AWS compare equal).

On **AWS** runs there are two extra checks: the cross-app links ("Find a Dental / Vision / Medical Plan") must point at that
tool's **AWS URL**, and nothing may still be requested from an on-prem host.

### URLs

Edit them in the dashboard (**Baseline · Medical/Dental/Vision** tab > *Environment URLs*), or in `baseline/environments.json`
(git-ignored; template: `baseline/environments.example.json`). `BASELINE_ENV=onprem|aws` picks which one a run uses, and
`PLAYWRIGHT_<SITE>_BASE_URL` still overrides both. An AWS run with no AWS URL fails on purpose rather than falling back to the
public site.

### Run it

```bash
npm run dashboard                       # Baseline tabs: choose environment, Capture or Compare, Run

# or from the command line
BASELINE_ENV=onprem npx playwright test --project=baseline-medical --update-snapshots   # CAPTURE (a new dated capture)
BASELINE_ENV=onprem npx playwright test --project=baseline-medical                      # re-check on-prem against itself
BASELINE_ENV=aws    npx playwright test --project=baseline-medical                      # COMPARE AWS to the baseline
```

Tags: `@Baseline`, `@Summary`, `@RetiredMedicare`, `@HeaderFooter`, `@Images`, `@Links`.

**Watch the browser:** tick *Show browser* in the dashboard, or add `--headed` on the command line (add `--workers=1` to get one window
at a time, which is what the dashboard does). Headless is the default, and CI is always headless.

**See the saved screenshots:** *View baseline screenshots* on the Baseline tabs, or `node .github/scripts/build-baseline-gallery.js`
and open `baselines/index.html`.

### Recommendation-logic tests in the baseline projects

Each `baseline-<site>` project also runs that tool's `tests/<site>/logic.spec.ts` (`@RecommendationFlow`), against the
environment you choose, so post validation checks that AWS recommends the same plans as On-Prem. They take no screenshots,
but capture runs include them too, so before and after migration run the same tests.

### Desktop and mobile in the baseline projects

Each tool also has a `baseline-<site>-phone` project: the same tests at phone size with touch. The size is chosen under **Admin** from Chrome's
device list (390×844 by default); a validation always uses the size its capture was taken at. In the dashboard,
**AWS Migration Tests** has a **Desktop** and a **Mobile** page. Each has its own captures, comparisons,
"migration complete" mark, sign-off, run history and PDF. From the command line, run one size at a time:

```
npx playwright test --project=baseline-medical          # desktop
npx playwright test --project=baseline-medical-phone    # mobile
```

### Failures that do not count

A font file that fails to load is noted in the report but does not fail a test. In step 4, a failed test that
you have inspected can be marked **Ignore it** with your name and a reason. It applies to that run only, can be
undone until sign-off, and is listed in the PDF. The Playwright report itself is not changed. The regular `medical` / `dental` / `vision`
projects still run them too.

### Captures and comparisons (SQLite index)

Baselines live only on this computer, in `baselines/` (git-ignored), indexed by `baselines/baselines.db` (Node's built-in
`node:sqlite`; no install). The PNGs stay ordinary files, because Playwright reads and writes them.

- **Capture** (`BASELINE_MODE=capture`, the dashboard's *Capture new baseline*, or `--update-snapshots`) writes a NEW dated
  folder: `baselines/baseline-<site>/<YYYYMMDD-HHMMSS>/<page>.png` plus `.inventory.json`. Earlier captures are never
  overwritten. A capture that only re-takes some pages (one test, a tag) starts from a copy of the previous capture, so it is
  still a complete baseline. Add a label in the dashboard (e.g. "before cutover") to find it later.
- **Compare** uses the newest On-Prem capture by default, or any earlier one: pick it under *Compare against* in the
  dashboard, or `BASELINE_CAPTURE=<folder>` on the command line. The baseline and the post-migration run do not have to
  happen on the same day: capture on-prem now, run AWS weeks later against that same capture, re-run it as often as you like.
- Every compare run is recorded (when, which environment and URL, which capture it used, pass/fail per page) and keeps its
  expected / actual images in `baselines/comparisons/`, so a result can still be looked at after the next run.
- **See them:** dashboard Baseline tabs > *View baseline screenshots* (pick a capture per tool) and *Captures & comparisons*
  (`/baselines/history`: every capture and comparison, a side-by-side page per comparison, and delete for old ones).
- Existing `baselines/baseline-<site>/<page>.png` files from before the database are imported automatically, as the first
  capture, the first time anything opens the database.
- Capture and compare on the same machine type: Mac renders differ from Linux (fonts), so mixing them makes every page differ.

```bash
BASELINE_ENV=onprem BASELINE_LABEL="before cutover" BASELINE_MODE=capture npx playwright test --project=baseline-medical
BASELINE_ENV=aws BASELINE_CAPTURE=20261215-103000 npx playwright test --project=baseline-medical   # against that capture
```

### Known behaviour

- **Known issues are baselined, new ones fail.** Own-site request failures (e.g. the `/fonts/slick.woff` 404 seen on the
  Summary pages) are stored in the inventory and shown as `defect-candidate` annotations; only failures that are not in the
  baseline fail a compare run. The "Skip to Main Content" link with a malformed `href` is reported the same way.
- **Links:** every link on the welcome and Summary pages is requested, and listed with its result in the report
  (`<page>-links.txt`). **403 passes** as "blocked" (corporate firewall or bot protection), with a warning; 400 also passes for
  hosts in `baseline/link-allowlist.json`, and 429/999 is a warning. The footer social links must match
  `baseline/social-links.json` whether or not they can be reached.
- **Summary actions:** each "Edit" link must open its step, and "View or Edit Your Responses" must show the responses.
- **Not covered yet:** new-tab behaviour of external links, and retired PSHB.