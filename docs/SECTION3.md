# IS4600 – Section 3 Test Automation (Cucumber + Cypress)

Automated tests for the **QA Training App** (Task 3 release), Section 3 test cases of **225063F** and **225105M**
(Category Management, User Management, Registration, Dashboard – SRS v2.2).
Source of the test cases: `IS4600_Task3_Section3_TestCases_v0.6_225063F_225105M.xlsx`.

## Prerequisites
- Node.js 18+ and Google Chrome (or Microsoft Edge: `npx cypress run --browser edge`)
- The QA Training App running at `http://localhost:8080` (see the Deployment Guide v1.2):
  `java -jar qa-training-app.jar` → check `http://localhost:8080/api/health`
- Access to the app's MySQL database. The registration tests use it to remove their test accounts
  before they run, because the app has no API for deleting users. The defaults match the Deployment Guide:

  | Variable | Default |
  |---|---|
  | `DB_HOST` | `127.0.0.1` |
  | `DB_PORT` | `3306` |
  | `DB_USER` | `root` |
  | `DB_PASSWORD` | *(empty)* |
  | `DB_NAME` | `qa_training_app` |

  Example for MySQL on another port: `DB_PORT=3307 npm test`.
  Only the named test accounts are deleted; `admin` and `user` are never deleted.

## Install and run
```bash
npm install                 # first time only
npm test                    # run all features (headless Chrome)
npm run test:section3       # run only the Section 3 features
npm run test:categories     # Category Management only
npm run test:users          # User Management only
npm run test:registration   # Registration only
npm run test:dashboard      # Dashboard only
npm run test:225105M        # only the test cases of 225105M
npm run test:open           # open the Cypress window and watch the tests run
npx cypress run --expose tags="@TC_S3_UI_003"   # run one test case by its ID
```
The HTML report is written to `reports/cucumber-report.html`.

## Allure Report
Every run also writes raw results to `allure-results/`, which Allure turns into an interactive report
(overview, results by feature and by UI/API, every Given/When/Then step with its Cypress commands, screenshots of
failures, environment). The Allure CLI is installed with `npm install`, and the current Allure 3 CLI does not need Java.
```bash
npm run test:allure         # clear old results, run the Section 3 features, build the report
npm run allure:open         # open the report in the browser
npm run allure:generate     # rebuild allure-report/ from the results of the last run
npm run allure:clean        # delete allure-results/ and allure-report/
```
`test:allure` builds the report even when some tests fail. Results from separate runs add up until you run
`allure:clean` (the `test:allure` script does that first).
Scenarios are labelled from their tags in `cypress/support/step_definitions/allure_hooks.js`:
epic *Section 3*, feature = module, story = UI/API tests, owner = tester, test case ID = `@TC_...`.
Report settings (name, grouping) are in `allurerc.mjs`.

## Project structure
```
cypress/
  e2e/features/section3/
    categories/
      category_api.feature               TC_S3_API_001-003, 010-013   (225063F)
      category_ui.feature                TC_S3_UI_001-003, 006, 011-013
      category_api_225105M.feature       TC_S3_API_017, 027-030       (225105M)
      category_ui_225105M.feature        TC_S3_UI_017, 026-029
    users/
      user_api.feature                   TC_S3_API_004, 014           (225063F)
      user_ui.feature                    TC_S3_UI_005, 014
      user_api_225105M.feature           TC_S3_API_016, 023-026       (225105M)
      user_ui_225105M.feature            TC_S3_UI_016, 018, 022-025
    registration/
      registration_api.feature           TC_S3_API_005-009            (225063F)
      registration_ui.feature            TC_S3_UI_004, 007-010
      registration_api_225105M.feature   TC_S3_API_019-022            (225105M)
      registration_ui_225105M.feature    TC_S3_UI_019-021
    dashboard/
      dashboard_api.feature              TC_S3_API_015                (225063F)
      dashboard_ui.feature               TC_S3_UI_015
      dashboard_api_225105M.feature      TC_S3_API_018                (225105M)
      dashboard_ui_225105M.feature       TC_S3_UI_030
    bugs/
      bugs_225063F.feature               BUG-01, BUG-02 (bug reports of 225063F, fail while open)
  support/
    commands.js                  API helpers, test-data setup/cleanup, visitAsAdmin / visitAsClient
    context.js                   data shared between the steps of a scenario
    step_definitions/            JavaScript behind the Gherkin steps (allure_hooks.js: Allure labels;
                                 *_225105M.js: steps added for the test cases of 225105M)
cypress.config.js                base URL, Cucumber + esbuild + Allure setup, deleteUsers database task
allurerc.mjs                     Allure Report settings
```

## How the tests are written
- One **Scenario per test case**, tagged with its ID (e.g. `@TC_S3_API_011`), plus `@API`/`@UI`, the module and the tester.
- **Login is not tested** (lecturer's instruction). Admin/Client tokens are obtained through the API as a
  precondition, and UI scenarios open pages with the session already set.
- Each scenario **sets up its own test data** (categories, plants and users through the API; old test accounts
  removed through the database), so scenarios are independent and can be run again on the same database.
  TC_S3_API_014 deactivates the default `user` account; a hook activates it again afterwards.
- UI steps use the app's `data-testid` attributes as selectors.
- **TC_S3_API_015 (Dashboard counts):** the manual test used a fixed data set. Other tests change the data,
  so the automated test checks step 2 of the case instead: every dashboard count equals the total from the
  list APIs (categories, plants, low stock, sales and revenue, client users by status).
- **TC_S3_UI_030 (Dashboard counts in the UI):** sets up plants with quantity 0, 3, 5 and 20 and one Admin sale,
  then compares every Dashboard value with the Categories, Plants, Sales and Users pages.
- **List pages with `?size=100`:** the list pages keep their state (search, sort, page, size) in the URL.
  TC_S3_UI_022, 025, 029 and 030 open the list with `?size=100`, so every row is on one page and the whole
  list can be checked.

## Status
### 225063F
| Module | Test cases | Automated |
|---|---|---|
| Category Management | API 001-003, 010-013; UI 001-003, 006, 011-013 | ✅ 14/14 passing |
| User Management | API 004, 014; UI 005, 014 | ✅ 4/4 passing |
| Registration | API 005-009; UI 004, 007-010 | ✅ 10/10 passing |
| Dashboard | API 015; UI 015 | ✅ 2/2 passing |
| **Total** | | **✅ 30/30 passing** |
| Bug reports | BUG-01, BUG-02 (`bugs/bugs_225063F.feature`) | 2 failing (defects open) |

The 2 bug scenarios replay the steps of BUG-01 and BUG-02 and check the expected result from the SRS, so they
fail while the defects are open:

| Scenario | Fails at | Defect |
|---|---|---|
| BUG-01 | After Cancel in the "Deactivate user" dialog, `PATCH /api/admin/users/{id}/deactivate` is still sent | BUG-01 |
| BUG-02 | "View users" on the Dashboard opens `/admin/plants` instead of `/admin/users` | BUG-02 |

BUG-01 deactivates `ruwan_01`; a hook activates it again afterwards.
TC_S3_UI_005 and TC_S3_UI_014 open the Users list with `?size=100`, and TC_S3_API_015 reads every page of the
plant and sales lists, so they still work when the shared database holds more test data.

### 225105M
| Module | Test cases | Automated |
|---|---|---|
| Category Management | API 017, 027-030; UI 017, 026-029 | ✅ 10/10 passing |
| User Management | API 016, 023-026; UI 016, 018, 022-025 | 8 passing, 3 failing (defects) |
| Registration | API 019-022; UI 019-021 | ✅ 7/7 passing |
| Dashboard | API 018; UI 030 | 1 passing, 1 failing (defect) |
| **Total** | | **26 passing, 4 failing (30 automated)** |

The 4 failing scenarios fail because of defects found in Task 3, the same results as the manual run
(see the Section 3 bug report). They fail at the step where the defect shows:

| Test case | Fails at | Defect |
|---|---|---|
| TC_S3_API_026 | Client token for the newly registered `tokn225105`: login returns 404 "User not found" | BUG-03 |
| TC_S3_UI_018 | Client session for the newly registered `sess_225105`: login returns 404 "User not found" (manual status: Blocked) | BUG-03 |
| TC_S3_UI_023 | After Cancel in the "Deactivate user" dialog, `PATCH /api/admin/users/{id}/deactivate` is still sent | BUG-01 |
| TC_S3_UI_030 | Dashboard Low stock differs from the number of "Low" badges on the Plants page (quantity 5 also gets the badge) | EXTRA-02 |

Each of these scenarios is tagged with its defect ID (`@BUG-01`, `@BUG-03`, `@EXTRA-02`), so the Allure Report
shows the defect next to the failure. Run the tests of one defect with, for example,
`npx cypress run --expose tags="@BUG-03" --spec "cypress/e2e/features/section3/users/*.feature"`.

TC_S3_UI_023 deactivates the default `user` account because of BUG-01; a hook activates it again afterwards.
