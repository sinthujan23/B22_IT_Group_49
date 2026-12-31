# IS4600 – Section 3 Test Automation (Cucumber + Cypress)

Automated tests for the **QA Training App** (Task 3 release), Section 3 test cases of **225063F**
(Category Management, User Management, Registration, Dashboard – SRS v2.2).
Source of the test cases: `IS4600_Task3_Section3_TestCases_v0.6_225063F_225105M.xlsx`.

## Prerequisites
- Node.js 18+ and Google Chrome
- The QA Training App running at `http://localhost:8080` (see the Deployment Guide v1.2):
  `java -jar qa-training-app.jar` → check `http://localhost:8080/api/health`

## Install and run
```bash
npm install                 # first time only
npm test                    # run all features (headless Chrome)
npm run test:section3       # run only the Section 3 features
npm run test:categories     # run only the Category Management features
npm run test:open           # open the Cypress window and watch the tests run
npx cypress run --env tags="@TC_S3_UI_003"   # run one test case by its ID
```
The HTML report is written to `reports/cucumber-report.html`.

## Project structure
```
cypress/
  e2e/features/section3/categories/
    category_api.feature     TC_S3_API_001-003, 010-013
    category_ui.feature      TC_S3_UI_001-003, 006, 011-013
  support/
    commands.js              API helpers, test-data setup/cleanup, visitAsAdmin
    context.js               data shared between the steps of a scenario
    step_definitions/        JavaScript behind the Gherkin steps
cypress.config.js            base URL, Cucumber + esbuild setup
```

## How the tests are written
- One **Scenario per test case**, tagged with its ID (e.g. `@TC_S3_API_011`), plus `@API`/`@UI`, the module and the tester.
- **Login is not tested** (lecturer's instruction). Admin/Client tokens are obtained through the API as a
  precondition, and UI scenarios open pages with the Admin session already set.
- Each scenario **creates and cleans its own test data** through the Admin API, so scenarios are independent
  and can be run again on the same database.
- UI steps use the app's `data-testid` attributes as selectors.

## Status
| Module | Test cases | Automated |
|---|---|---|
| Category Management | API 001-003, 010-013; UI 001-003, 006, 011-013 | ✅ 14/14 passing |
| User Management | API 004, 014; UI 005, 014 | ⏳ |
| Registration | API 005-009; UI 004, 007-010 | ⏳ |
| Dashboard | API 015; UI 015 | ⏳ |
