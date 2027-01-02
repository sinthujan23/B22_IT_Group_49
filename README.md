# IS4600 – Section 3 Test Automation (Cucumber + Cypress)

Automated tests for the **QA Training App** (Task 3 release), Section 3 test cases of **225063F**
(Category Management, User Management, Registration, Dashboard – SRS v2.2).
Source of the test cases: `IS4600_Task3_Section3_TestCases_v0.6_225063F_225105M.xlsx`.

## Prerequisites
- Node.js 18+ and Google Chrome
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
npm run test:open           # open the Cypress window and watch the tests run
npx cypress run --env tags="@TC_S3_UI_003"   # run one test case by its ID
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

## Jenkins (CI) with Allure Report
The `Jenkinsfile` is a pipeline that Jenkins runs on every new commit to this branch:

1. **Install dependencies** – `npm ci`
2. **Start QA Training App** – uses the running app, or starts the jar given in `APP_JAR` (and stops it again at the end)
3. **Run Section 3 tests** – all Section 3 features in headless Chrome
4. **Publish** – the Allure Report (with trend across builds) and the Cucumber HTML report

Build colours: **green** = all tests passed, **yellow (UNSTABLE)** = some tests failed (the report is still
published), **red** = the pipeline itself broke (e.g. the app did not start).

Set up a local Jenkins (everything is configured from `jenkins/casc.yaml`, no manual clicking):
```bash
brew install jenkins-lts                       # once (needs Java 17 or 21)
cp jenkins/local.env.example jenkins/local.env # once, then edit: password, node folder, DB port, app jar
./jenkins/start-jenkins.sh                     # installs the plugins and Allure, starts Jenkins
```
Then open **http://localhost:8090**, log in with the user from `jenkins/local.env`, open the job
**IS4600-Section3-225063F** and click **Build Now** (it also checks GitHub every 5 minutes and builds new commits).
On a build page, click **Allure Report**. Jenkins uses port 8090 because the app uses 8080.

## Project structure
```
cypress/
  e2e/features/section3/
    categories/
      category_api.feature       TC_S3_API_001-003, 010-013
      category_ui.feature        TC_S3_UI_001-003, 006, 011-013
    users/
      user_api.feature           TC_S3_API_004, 014
      user_ui.feature            TC_S3_UI_005, 014
    registration/
      registration_api.feature   TC_S3_API_005-009
      registration_ui.feature    TC_S3_UI_004, 007-010
    dashboard/
      dashboard_api.feature      TC_S3_API_015
      dashboard_ui.feature       TC_S3_UI_015
  support/
    commands.js                  API helpers, test-data setup/cleanup, visitAsAdmin / visitAsClient
    context.js                   data shared between the steps of a scenario
    step_definitions/            JavaScript behind the Gherkin steps (allure_hooks.js: Allure labels)
cypress.config.js                base URL, Cucumber + esbuild + Allure setup, deleteUsers database task
allurerc.mjs                     Allure Report settings
Jenkinsfile                      Jenkins pipeline (install, start app, test, publish Allure)
jenkins/
  casc.yaml                      Jenkins configuration as code: admin user, Allure tool, pipeline job
  plugins.txt                    Jenkins plugins
  start-jenkins.sh               starts Jenkins on port 8090
  ensure-app.sh / stop-app.sh    start / stop the QA Training App during a build
  local.env.example              settings for your computer (copy to local.env, not committed)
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

## Status
| Module | Test cases | Automated |
|---|---|---|
| Category Management | API 001-003, 010-013; UI 001-003, 006, 011-013 | ✅ 14/14 passing |
| User Management | API 004, 014; UI 005, 014 | ✅ 4/4 passing |
| Registration | API 005-009; UI 004, 007-010 | ✅ 10/10 passing |
| Dashboard | API 015; UI 015 | ✅ 2/2 passing |
| **Total** | | **✅ 30/30 passing** |
