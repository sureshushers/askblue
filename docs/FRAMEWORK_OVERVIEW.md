# DXUAT-Automation: Framework Overview

## 1. Summary

DXUAT-Automation is a Playwright (TypeScript) framework for automating regression on the MyBlue / AskBlue web applications. The repo currently covers the Medical, Dental and Vision plan-finder sites. It comes with a web dashboard where tests are triggered and HTML reports are read.

The main change is **who can run the tests**. In the legacy process, UAT depended on the automation team for every regression run. With this framework, any tester, including manual testers, can trigger a run and read the report without an automation engineer.

## 2. Problem statement

The legacy automation is a monolithic Selenium hybrid framework. It created these problems:

| Problem | What it looks like today |
|---|---|
| **Complex setup and maintenance** | Onboarding a new member needs system access, VDI provisioning, tool installation (Eclipse) and the latest code from corporate GitHub. This takes many SNOW tickets. |
| **Skillset requirement** | Whoever runs a script has to understand the framework well enough to troubleshoot it. |
| **Outdated framework** | It is a legacy stack and doesn't suit modern web apps (Angular, React, Next.js). Newer tools work directly at the browser layer and are much faster. |
| **Slow, restricted execution** | Runs are slow: 28 scripts take close to 4 hours. There is no parallel or headless execution. Scripts fail unless a machine is logged in, so a dedicated VDI or tester is needed. |
| **Automation team dependency** | A UAT member can't run a script without the automation team. Every regression run goes through them. |
| **No code review or governance** | Changes after script rework go straight to main with no branching, pull request or approval. |

### How a release cycle worked

The My Blue PI release cycle is a hand-off between two teams at every stage.

| Stage | UAT team | Automation team |
|---|---|---|
| Test analysis | Identifies manual test cases from user stories and prepares the test summary. | Analyses design documents and user stories, and picks the regression candidates to automate. |
| Test design | Prepares test cases in Zephyr, raises test data requests and shares data. | Writes the scripts, populates test data, does a dry run and raises a pull request. |
| Test execution | Validates the staging build, notifies the team and supports data questions. | Runs the release test cases, reworks failing scripts, shares results and monitors the run. |

UAT waits for the automation team at each stage, and each wait adds days to a release.

## 3. The solution

### Framework

| Area | Detail |
|---|---|
| Engine | Playwright Test with TypeScript, running on Chrome. |
| Structure | One shared config. Each site is its own Playwright project (`medical`, `dental`, `vision`) with its own tests, page objects, fixtures and content data. |
| Layers | Framework layer (config, reporting, utilities), page object layer (selectors and page actions), test script layer (suites and test data). |
| Targeting | Run by site, tag (e.g. `@WelcomePage`, `@RecommendationFlow`, `@Design2027`), spec file or single test. |
| Execution | GitHub Actions orchestrates runs. The latest scripts are pulled and run in a Docker container, and test data is read at run time. |
| Parallel and headless | Tests run in parallel. On CI, each site runs as its own job with 3 workers, so 9 tests run at once. |
| Reporting | Playwright HTML report with screenshots and traces. CI keeps them for failed tests only. Local runs keep them for every test. |

### The dashboard (ACTS)

- Run buttons run everything, one site, one tag, one spec file or one test.
- Live progress is shown during a run.
- Every finished run's HTML report is added to a per-site run history.
- The local version starts with `npm run dashboard`.

The ACTS platform in the deck extends this with projects and releases, separate suites for UAT and PROD, scheduling, email notification, test metrics and management reports.

### Agentic AI (proposed)

The architecture includes an AI layer, using local models (LM Studio or Ollama) and Playwright MCP, that turns manual test cases into Playwright scripts. This is proposed work, not part of the current repo.

## 4. How it solves each problem

| Problem | How the new framework addresses it |
|---|---|
| Complex setup | No local tool stack. Tests run on a central server or through the dashboard. |
| Skillset requirement | The person running tests only clicks Run and reads the report. No troubleshooting skill is needed. |
| Outdated framework | Playwright is built for modern web apps and works at the browser layer. |
| Slow, restricted execution | Parallel and headless runs. Tests can also be scheduled. |
| Automation team dependency | UAT and manual testers run tests on demand. The automation team builds and maintains scripts. |
| No governance | Branches, pull requests and approval before merging to main. The ACoE validates coding standards. |

## 5. Operating model

| | Legacy | DXUAT-Automation |
|---|---|---|
| Who runs tests | Dedicated automation team | Any tester, including manual testers |
| Tester setup | Eclipse, VDI, latest code from corporate GitHub, SNOW tickets | Dashboard or GitHub Actions |
| Execution | Sequential, needs a logged-in machine | Parallel, headless, on demand or scheduled |
| Reports | Shared by the automation team | HTML report in run history, available to the whole team |
| Code governance | None | Pull request approval |
| Time for 28 scripts | Close to 4 hours | **[add measured time]** |

**UAT team:** triggers regression, reads reports, and re-runs single tests to confirm fixes.
**ACoE (automation team):** builds and maintains scripts, reviews pull requests, and maintains the infrastructure and security patches.

## 6. Current limitations

- The local dashboard needs Node 20, `npm install` and the Playwright browsers on each machine.
- The self-hosted Docker runner is a proof of concept. Jobs queue if that machine is asleep or Docker is stopped.
- Tests run with no retries, so a flaky test shows as a failure on its first attempt.
- The AI layer, scheduling, notification and metrics features in the deck are not yet in this repo.
