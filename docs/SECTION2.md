# IS4600 – Section 2 Test Automation (Cucumber + Cypress)

Automated tests for the **QA Training App** (Task 3 release), Section 2 test cases of **224158T**
(Plant Management, Plant Catalog, Plant Details – SRS 6.4, 7.3, 7.4).
Sources: `TestCaseDocument_Plant_Section2_v0.1.xlsx` and `Bug_Report_Plant_Section2.docx`.

## Prerequisites
- Node.js 22 or newer and Google Chrome
- The QA Training App running at `http://localhost:8080`
- The default accounts (admin / Admin@123 and user / User@123). No database settings are needed for Section 2.

## Run one test case
```bash
npx cypress run --expose tags="@PLT-UI-02"
```
The other commands are in the group [README](../README.md).

## Section 2 files
```
cypress/
  e2e/features/section2/
    plants/
      plant_management_ui_224158T.feature     PLT-UI-01 to 10
      plant_management_api_224158T.feature    PLT-API-01 to 06, 08 to 13, 15
      plant_catalog_ui_224158T.feature        PLT-UI-11 to 13
      plant_catalog_api_224158T.feature       PLT-API-07, 14
      plant_details_ui_224158T.feature        PLT-UI-14, 15
    bugs/
      plant_bugs_224158T.feature              S2-BUG-001, S2-BUG-002
  support/
    section2/plant_commands_224158T.js        create, find and remove test plants through the Admin API
    step_definitions/
      section2_allure_hooks_224158T.js        labels for the Allure Report
      section2_data_steps_224158T.js          test data and cleanup
      section2_api_steps_224158T.js           API checks
      section2_plants_ui_steps_224158T.js     Admin Plants pages
      section2_catalog_ui_steps_224158T.js    Client Plant Catalog and Plant Details
```

## How the tests are written
- One **Scenario per test case**, tagged with its ID, `@section2`, `@API`/`@UI`, the module and the tester.
- **Expected results come from the SRS**, so a test fails where the app does not follow the SRS.
- S2-BUG-001 and S2-BUG-002 are BUG-001 and BUG-002 in the Section 2 bug report. The prefix keeps them apart
  from the Section 1 defects with the same numbers.

## Test data
- The tests set the price and quantity of the plants named in the test cases: Cereus, Haworthia, Echeveria,
  Aloe Vera, Snake Plant, Jade Plant and Boston Fern (in Indoor > Succulents / Ferns).
- Plants that a test adds or deletes (Moon Cactus, Zebra Haworthia, Golden Barrel, Pencil Cactus, ...) are removed
  first if they already exist, together with their sales.
- PLT-UI-01 and PLT-UI-11 create a temporary category "QA Paging" and delete it afterwards.
- The Section 3 test TC_S3_API_010 deletes the category "Indoor" with its plants. Section 2 creates what it needs again.
