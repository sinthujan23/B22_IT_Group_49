# IS4600 – Section 2 Test Automation (Cucumber + Cypress)

Automated tests for the **QA Training App** (Task 3 release), covering Section 2 Plant Management, Plant Catalog and Plant Details functionality.

This section includes automation contributions from two students:

- **224117T:** Admin Plant Management UI automation.
- **224158T:** Plant Management, Plant Catalog, Plant Details UI and API automation, including defect-related tests.

## Prerequisites

- Node.js 22 or newer.
- Google Chrome.
- The QA Training App running at `http://localhost:8080`.
- Default application accounts:

| Role | Username | Password |
|---|---|---|
| Admin | admin | Admin@123 |
| Client | user | User@123 |

No database settings are required to run the Section 2 tests independently.

## Run Tests

### 224117T – Plant Management UI

Run the Plant Management UI tests:

```bash
npx cypress run --spec "cypress/e2e/features/section2/plant-management/plant_management_ui_224117T.feature"
```

Run an individual test case:

```bash
npx cypress run --spec "cypress/e2e/features/section2/plant-management/plant_management_ui_224117T.feature" --env tags="@TC_S2_UI_06"
```

Run defect-related tests:

```bash
npx cypress run --spec "cypress/e2e/features/section2/plant-management/plant_management_ui_224117T.feature" --env tags="@BUG_003"
```

```bash
npx cypress run --spec "cypress/e2e/features/section2/plant-management/plant_management_ui_224117T.feature" --env tags="@BUG_004"
```

### 224158T – Plant Management, Catalog and Details

Run an individual test case:

```bash
npx cypress run --expose tags="@PLT-UI-02"
```

Other execution commands are available in the group [README](../README.md).

## Section 2 Files

### 224117T – Admin Plant Management UI

```text
cypress/
  e2e/features/section2/
    plant-management/
      plant_management_ui_224117T.feature

  support/
    step_definitions/
      plant_management_ui_224117T.js
      plant_management_api_224117T.js
    context.js
```

### 224158T – Plant Management, Plant Catalog and Plant Details

```text
cypress/
  e2e/features/section2/
    plants/
      plant_management_ui_224158T.feature
      plant_management_api_224158T.feature
      plant_catalog_ui_224158T.feature
      plant_catalog_api_224158T.feature
      plant_details_ui_224158T.feature

    bugs/
      plant_bugs_224158T.feature

  support/
    section2/
      plant_commands_224158T.js

    step_definitions/
      section2_allure_hooks_224158T.js
      section2_data_steps_224158T.js
      section2_api_steps_224158T.js
      section2_plants_ui_steps_224158T.js
      section2_catalog_ui_steps_224158T.js
```

## Test Case Coverage

### 224117T – Admin Plant Management UI

| Test Case ID | Description |
|---|---|
| TC_S2_UI_06 | Filter plants by sub-category |
| TC_S2_UI_07 | Filter plants by main category |
| TC_S2_UI_08 | Filter plants using an invalid category ID |
| TC_S2_UI_09 | Verify Add Plant button navigation |
| TC_S2_UI_10 | Verify Edit action navigation |
| TC_S2_UI_17 | Verify Quantity is mandatory |
| TC_S2_UI_18 | Verify Quantity accepts only whole numbers |
| TC_S2_UI_19 | Verify Price is mandatory |
| TC_S2_UI_20 | Verify zero initial quantity is accepted |
| TC_S2_UI_21 | Verify negative quantity is rejected during editing |
| TC_S2_UI_22 | Verify excessive price is rejected during editing |

Defect-related scenarios:

- BUG-003 – Zero price accepted.
- BUG-004 – Pagination after deleting the only plant on the last page.

### 224158T – Plant Management, Catalog and Details

| Module | Test Case IDs |
|---|---|
| Plant Management UI | PLT-UI-01 to PLT-UI-10 |
| Plant Management API | PLT-API-01 to PLT-API-06, PLT-API-08 to PLT-API-13, PLT-API-15 |
| Plant Catalog UI | PLT-UI-11 to PLT-UI-13 |
| Plant Catalog API | PLT-API-07, PLT-API-14 |
| Plant Details UI | PLT-UI-14, PLT-UI-15 |
| Defect tests | S2-BUG-001, S2-BUG-002 |

## How the Tests Are Written

- Each test case is implemented as a separate Gherkin Scenario.
- Scenarios are tagged with their test case IDs, such as `@TC_S2_UI_06` or `@PLT-UI-02`.
- Common tags identify the section, testing type, module and tester.
- UI and API automation are maintained in separate feature files and step-definition files.
- Reusable helper functions are used for common operations such as authentication, navigation, form entry, test-data creation and cleanup.
- UI tests use `data-testid` attributes wherever available.
- API tests verify HTTP responses and application behaviour.
- Expected results are based on the SRS, rather than the application's current implementation.

## Test Data and Cleanup – 224158T

- The tests configure the price and quantity of existing plants, including Cereus, Haworthia, Echeveria, Aloe Vera, Snake Plant, Jade Plant and Boston Fern.
- These plants belong to the Indoor category and relevant sub-categories, such as Succulents and Ferns.
- Plants created or deleted during testing, such as Moon Cactus, Zebra Haworthia, Golden Barrel and Pencil Cactus, are cleaned up before or after execution as required.
- PLT-UI-01 and PLT-UI-11 temporarily create a category named `QA Paging` and delete it after execution.
- Section 2 recreates the required test data because the Section 3 test `TC_S3_API_010` deletes the `Indoor` category and its plants.
- Test plants are created, located and removed through the Admin API using reusable helper commands.

## Defect Coverage

### 224117T

| Defect | Description |
|---|---|
| BUG-003 | Application accepts a plant price of zero. |
| BUG-004 | Application does not navigate to the previous page after deleting the only plant on the last page. |

### 224158T

| Defect | Description |
|---|---|
| S2-BUG-001 | Defect documented in the Section 2 bug report. |
| S2-BUG-002 | Defect documented in the Section 2 bug report. |

The `S2-` prefix distinguishes these defects from defects with the same numbers in other sections.

## Execution Status

Execution results should be recorded separately for each student's contribution after running the relevant feature files.

| Student ID | Contribution | Test Cases |
|---|---|---:|
| 224117T | Admin Plant Management UI | 13 scenarios |
| 224158T | Plant Management, Catalog, Details and defect tests | 30 scenarios |
| **Total** | **Section 2 automation** | **43 scenarios** |

*Note: The total above counts the listed scenarios, including the two defect scenarios for each contribution. Update the execution status with actual Cypress results.*

