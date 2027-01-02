# B22_IT_Group_49 – IS4600 IT Quality Assurance

Group assignment for **IS4600 IT Quality Assurance** – Group **49**.
Test automation of the **QA Training App** (plant store: Admin App, Client App and API) against **SRS v2.2**.

**Framework:** Cucumber (Gherkin) + Cypress, with Allure reports

## Branches
Each section is automated on its own branch and merged into `main` when it is finished.

| Branch | Section | Owner | Status |
|---|---|---|---|
| `section1/224164H-automation` | Section 1 – Buy Plant, My Purchases | 224164H | Pull request to `main` |
| `section1/<index>-automation` | Section 1 – Sales | 225096H | – |
| `section2/<index>-automation` | Section 2 – Plant Management, Plant Catalog, Plant Details | – | – |
| `section3/225063F-automation` | Section 3 – Category Management, User Management, Registration, Dashboard | 225063F | Merged into `main` |
| `section3/225105M-automation` | Section 3 – Category Management, User Management, Registration, Dashboard | 225105M | Merged into `main` |

Each section adds its own part below, in the same layout: members, test cases, results and how to run them.

---

## Section 1 – Sales, Buy, My Purchases
**Members:** 225096H, 224164H · **Test cases:** Section 1 test case sheet (Task 1)

### Results
| Member | Test cases | Automated | Result |
|---|---|---|---|
| 225096H | TC_S1_API_001-015, TC_S1_UI_001-015 (Sales) | – | *to be added by 225096H* |
| 224164H | TC_S1_API_016-030, TC_S1_UI_016-030 (Buy Plant, My Purchases) | 30 | 22 passing, 8 failing (defects) |

### Test cases by module
| Module | 224164H |
|---|---|
| Buy Plant | API 016-024 · UI 016-025 |
| My Purchases | API 025-030 · UI 026-030 |

### Failing tests (defects found in Task 3)
These 8 tests fail because the app has a defect, not because of the tests.
Each one is tagged with its defect ID (for example `@BUG-002`).

| Test case | What goes wrong | Defect |
|---|---|---|
| TC_S1_API_019, TC_S1_API_029, TC_S1_API_030, TC_S1_UI_018 | A Client purchase does not reduce the plant's stock | BUG-002 |
| TC_S1_API_026, TC_S1_UI_027 | My Purchases shows other Clients' purchases | BUG-001 |
| TC_S1_UI_021 | Quantity 0 shows "Quantity must be at least 1" | BUG-003 |
| TC_S1_UI_028 | My Purchases shows the purchase time in UTC, not Sri Lanka time | BUG-005 (225096H's report) |
| TC_S1_UI_027 | A newly registered Client cannot log in | BUG-03 (Section 3 report) |

### Run Section 1
```bash
npm install                    # first time only
npm run test:section1          # all Section 1 tests
npm run test:224164H           # only the tests of 224164H (30)
npm run test:allure:section1   # run Section 1 and build the Allure report
npm run allure:open            # open the Allure report
```
TC_S1_API_026 needs a second Client account, created once when the app starts.
Full details (setup, accounts, project structure, how the tests are written):
[docs/SECTION1.md](docs/SECTION1.md)

## Section 2 – Plant Management, Plant Catalog, Plant Details
*To be added by the Section 2 members (same layout as Section 3).*

---

## Section 3 – Category Management, User Management, Registration, Dashboard
**Members:** 225063F, 225105M · **Test cases:** `IS4600_Task3_Section3_TestCases_v0.6_225063F_225105M.xlsx`

### Results
| Member | Test cases | Automated | Result |
|---|---|---|---|
| 225063F | TC_S3_API_001-015, TC_S3_UI_001-015 | 30 | ✅ 30 passing |
| 225105M | TC_S3_API_016-030, TC_S3_UI_016-030 | 30 | 26 passing, 4 failing (defects) |
| **Total** | | **60** | **56 passing, 4 failing** |

### Test cases by module
| Module | 225063F | 225105M |
|---|---|---|
| Category Management | API 001-003, 010-013 · UI 001-003, 006, 011-013 | API 017, 027-030 · UI 017, 026-029 |
| User Management | API 004, 014 · UI 005, 014 | API 016, 023-026 · UI 016, 018, 022-025 |
| Registration | API 005-009 · UI 004, 007-010 | API 019-022 · UI 019-021 |
| Dashboard | API 015 · UI 015 | API 018 · UI 030 |

### Failing tests (defects found in Task 3)
These 4 tests fail because the app has a defect. The manual test run had the same results.
Each one is tagged with its defect ID (for example `@BUG-03`).

| Test case | What goes wrong | Defect |
|---|---|---|
| TC_S3_API_026 | A newly registered Client cannot log in ("User not found") | BUG-03 |
| TC_S3_UI_018 | A newly registered Client cannot log in, so the Client session cannot start | BUG-03 |
| TC_S3_UI_023 | Cancel in the "Deactivate user" dialog still deactivates the user | BUG-01 |
| TC_S3_UI_030 | The Plants page shows the "Low" badge at quantity 5, so it does not match the Dashboard | EXTRA-02 |

### Run Section 3
```bash
npm install                 # first time only
npm run test:section3       # all Section 3 tests (60)
npm run test:225105M        # only the tests of 225105M
npm run test:allure         # run Section 3 and build the Allure report
npm run allure:open         # open the Allure report
```
Full details (setup, database settings, project structure, how the tests are written):
[docs/SECTION3.md](docs/SECTION3.md)

---

## Running the tests
1. Start the QA Training App (`java -jar qa-training-app.jar`) so it runs at `http://localhost:8080`.
2. Run `npm install`, then `npm test` (headless Chrome). Without Chrome: `npx cypress run --browser edge`.
