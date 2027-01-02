# IS4600 – Section 1 Test Automation (Cucumber + Cypress)

Automated tests for the **QA Training App** (Task 3 release), Section 1 test cases of **225096H** (Sales) and
**224164H** (Buy Plant and My Purchases) – SRS v2.2.

## Prerequisites
- Node.js 22 or newer (Cypress 16 needs it; with nvm: `nvm install 24`) and Google Chrome
- The QA Training App running at `http://localhost:8080` (see the Deployment Guide v1.2):
  `java -jar qa-training-app.jar` → check `http://localhost:8080/api/health`
- A second Client account that can log in (only needed by TC_S1_API_026), created once as shown below.
- The Section 1 tests do not use the database directly, so the `DB_*` settings in `docs/SECTION3.md`
  are not needed to run Section 1 alone.
- If port 8080 is in use, start the app with `--server.port=8081` and set `CYPRESS_BASE_URL=http://localhost:8081`
  before running the tests.
- Use MySQL 8 for the app's database if you can. The MariaDB 10.4 in XAMPP also works, but there the app's sale
  times have no fractions of a second. Sales made in the same second then have no order, which makes
  TC_S1_UI_030 fail.

### Second Client account (needed once)
TC_S1_API_026 checks that one Client cannot see another Client's purchases, so it needs two Clients
that can log in. Accounts created through Registration cannot log in in this build (404 "User not found",
BUG-03 in the Section 3 report). Accounts the app creates when it starts are not affected, so the second
Client is created once by starting the app with these settings (`application.yml` is not changed):

```bash
java -jar qa-training-app.jar --app.seed.client.username=kavi_seed --app.seed.client.password=Plant@123 "--app.seed.client.full-name=Kavi Seed" --app.seed.client.email=kavi_seed@example.com
```

After that, start the app normally; the account stays in the database.

| Role | Username | Password | Used for |
|---|---|---|---|
| Admin | admin | Admin@123 | creating test plants, Admin sales, checking stock |
| Client A | user | User@123 | almost every test (default account) |
| Client B | kavi_seed | Plant@123 | TC_S1_API_026 only |

The accounts are set in `cypress/support/section1/context_224164H.js`.

## Install and run
```bash
npm install                 # first time only
npm run test:section1       # all Section 1 features
npm run test:225096H        # only the test cases of 225096H (30)
npm run test:224164H        # only the test cases of 224164H (30)
npm run test:sales          # Sales only
npm run test:buy-plant      # Buy Plant only
npm run test:my-purchases   # My Purchases only
npm run test:open           # open the Cypress window and watch the tests run
npx cypress run --expose tags="@TC_S1_UI_018"   # run one test case by its ID
```

## Allure Report
```bash
npm run test:allure:section1   # clear old results, run the Section 1 features, build the report
npm run allure:open            # open the report in the browser
```
Section 1 scenarios are labelled in `cypress/support/step_definitions/section1_allure_hooks_224164H.js`:
epic *Section 1*, feature = module (Buy Plant / My Purchases), story = UI/API tests, owner = tester,
test case ID = `@TC_...`, and an issue link for each defect tag. The feature name *Sales* is added in
`section1_sales_hooks_225096H.js`.

## Project structure (Section 1 files)
```
cypress/
  e2e/features/section1/
    sales/
      sales_api_225096H.feature            TC_S1_API_001-015   (225096H)
      sales_ui_225096H.feature             TC_S1_UI_001-015
    buy-plant/
      buy_plant_api_224164H.feature        TC_S1_API_016-024   (224164H)
      buy_plant_ui_224164H.feature         TC_S1_UI_016-025
    my-purchases/
      my_purchases_api_224164H.feature     TC_S1_API_025-030   (224164H)
      my_purchases_ui_224164H.feature      TC_S1_UI_026-030
  support/
    section1/
      context_224164H.js                   accounts and data shared between the steps of a Section 1 scenario
      helpers_224164H.js                   API helpers, test plants, opening Client pages already logged in
      sales_helpers_225096H.js             reading recorded sales, creating several plants, removing test data
    step_definitions/
      section1_allure_hooks_224164H.js     resets Section 1 data and labels each Section 1 test in Allure
      section1_common_steps_224164H.js     logins, test plants, purchases, stock checks
      section1_api_steps_224164H.js        API requests and response checks
      section1_ui_steps_224164H.js         Buy Plant and My Purchases page steps
      section1_sales_hooks_225096H.js      Allure feature name, removes the test data after each Sales scenario
      section1_sales_api_steps_225096H.js  Sales API requests and checks
      section1_sales_ui_steps_225096H.js   Sales list and Sell Plant page steps
```

## How the tests are written
- One **Scenario per test case**, tagged with its ID (e.g. `@TC_S1_API_019`), plus `@section1`, `@API`/`@UI`,
  the module (`@BuyPlant`/`@MyPurchases`) and the tester (`@224164H`).
- **Kept apart from Section 3:** all step definitions are global in this project, so Section 1 uses its own
  helper functions (`s1Api`, `s1CreatePlant`, ...) and its own scenario data (`s1`) instead of adding Cypress
  commands or fields with the same names as Section 3's. The steps `the response status is {int}` and
  `the response message is {string}` are shared with Section 3 (`api_steps.js`).
- **Test data:** each scenario creates its own plants through the Admin API, in the category
  `AutoMain > AutoSub`, with a unique name such as `Aloe Vera k3f9a1`. Scenarios do not depend on data
  already in the database and can be run again.
- **Expected results come from the SRS**, not from what the app does, so a test fails where the app does
  not follow the SRS.
- **UI login:** UI tests get the Client token through the API and open pages with the session already set,
  as the Client App does after its login form. The Guest tests (TC_S1_UI_025, UI_026) use the real login form.
- **TC_S1_UI_023** uses two browsers in the manual test case. Cypress drives one, so the Admin sale in the
  middle is made through the Admin API, which has the same effect as selling in the Admin App.
- UI steps use the app's `data-testid` attributes as selectors.

### Sales tests (225096H)
Each Sales scenario deletes the plants and sales it created, also when it fails. Sales made by anyone else are
never deleted, so some tests differ a little from the written test case:

| Test case | Difference |
|---|---|
| All | Plant names get a unique ending. Client purchases use the default Client `user` instead of `nimal_s1` (BUG-03) |
| API_007, UI_008 | The labels and order are checked for the scenario's own plants. The whole list must also be in name order |
| API_008 | The two newest sales are checked, not the total number of sales |
| API_009, API_010, UI_004 | Every row must have the right customer type, instead of checking the total |
| API_012 | The list is also searched by the plant's unique name, so the totals 1 and 0 are exact |
| UI_001 | The first column header is "Plant" in the app ("Plant name" in the test case) |
| UI_002 | The list is opened with Admin sales only and 100 rows, so that all three sales are on the page |
| UI_006 | "No sales found" is reached with a search that matches nothing |

API_008 and UI_002 wait a second between sales, so that "newest first" is clear on every database.

## Status
### 225096H
| Module | Test cases | Automated |
|---|---|---|
| Sales | API 001-015; UI 001-015 | **28 passing, 2 failing (30 automated)** |

Results of two full runs on 3 January 2027, about 01:50 Sri Lanka time (`npm run test:225096H`, Cypress 16.7.0,
Chrome 159, Node 22, MariaDB 10.4). Both runs had the same result. The 2 failing scenarios have no defect ID:

| Test case | Fails at | Reason |
|---|---|---|
| TC_S1_UI_005 | The page shows "“Sold to” must be on or after “Sold from”" (expected "soldFrom must be on or before soldTo") | The page has its own message. The API returns the expected one (TC_S1_API_011 passes) |
| TC_S1_API_012 | No sale is found on the UTC date of the sale (expected 1) | The app filters by Sri Lanka day, the test case says UTC day. The two dates differ only between 00:00 and 05:30 Sri Lanka time, so the test fails only when run in that time |

### 224164H
| Module | Test cases | Automated |
|---|---|---|
| Buy Plant | API 016-024; UI 016-025 | 16 passing, 3 failing (defects) |
| My Purchases | API 025-030; UI 026-030 | 6 passing, 5 failing (defects) |
| **Total** | | **22 passing, 8 failing (30 automated)** |

Results of the full run on 2 January 2027 (`npm run test:224164H`, Cypress 16.7.0, Chrome 159, Node 24).
The 8 failing scenarios fail because of defects found in Task 3, not because of the tests.
They fail at the step where the defect shows:

| Test case | Fails at | Defect |
|---|---|---|
| TC_S1_API_019 | After buying 4 of a plant with stock 50, the stock is still 50 (expected 46) | BUG-002 |
| TC_S1_UI_018 | After buying 2 on the Buy Plant page, Available Stock still shows 6 (expected 4) | BUG-002 |
| TC_S1_UI_021 | Quantity 0 shows "Quantity must be at least 1" instead of "Quantity must be greater than 0" | BUG-003 |
| TC_S1_API_026 | Client A's My Purchases list includes a purchase made by Client B | BUG-001 |
| TC_S1_API_029 | The purchase does not reduce the stock, but the Admin delete still adds the 2 back, so the stock ends at 5 (expected 3). Fails at the last step, after the delete | BUG-002 |
| TC_S1_API_030 | After buying the entire remaining stock, availableStock is 1 (expected 0) | BUG-002 |
| TC_S1_UI_027 | The newly registered Client cannot log in: login returns 404 "User not found" (manual status: Blocked) | BUG-03 (Section 3 report) |
| TC_S1_UI_028 | The purchase time is shown in UTC (04:01) instead of Sri Lanka time (09:31) | BUG-005 (225096H's report) |

Each of these scenarios is tagged with its defect (`@BUG-001`, `@BUG-002`, `@BUG-003`, `@BUG-03`, `@BUG-005`, plus the descriptive tags
`@DEFECT-registered-client-cannot-login`, `@DEFECT-purchase-time-in-UTC`), so the Allure Report shows the
defect next to the failure. Run the tests of one defect with, for example,
`npx cypress run --expose tags="@BUG-002" --spec "cypress/e2e/features/section1/**/*.feature"`.
