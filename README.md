# B22_IT_Group_49 – IS4600 IT Quality Assurance

Group assignment for **IS4600 IT Quality Assurance** – Group **49**.
Test automation of the **QA Training App** (plant store: Admin App, Client App and API) against **SRS v2.2**.

**Framework:** Cucumber (Gherkin) + Cypress, with Allure reports, run automatically by Jenkins

## Branches
Each section is automated on its own branch and merged into `main` when it is finished.

| Branch | Section | Owner | Status |
|---|---|---|---|
| `section1/224164H-automation` | Section 1 – Buy Plant, My Purchases | 224164H | Merged into `main` |
| `section1/225096H-automation` | Section 1 – Sales | 225096H | Not merged yet |
| `section2/224158T-automation` | Section 2 – Plant Management, Plant Catalog, Plant Details | 224158T | Merged into `main` |
| `section3/225063F-automation` | Section 3 – Category Management, User Management, Registration, Dashboard | 225063F | Merged into `main` |
| `section3/225105M-automation` | Section 3 – Category Management, User Management, Registration, Dashboard | 225105M | Merged into `main` |

Each section adds its own part below, in the same layout: members, test cases, results and how to run them.

---

## Section 1 – Sales, Buy, My Purchases
**Members:** 225096H, 224164H · **Test cases:** Section 1 test case sheet (Task 1)

### Results
| Member | Test cases | Automated | Result |
|---|---|---|---|
| 225096H | TC_S1_API_001-015, TC_S1_UI_001-015 (Sales) | 30 | 28 passing, 2 failing (see below) |
| 224164H | TC_S1_API_016-030, TC_S1_UI_016-030 (Buy Plant, My Purchases) | 30 | 22 passing, 8 failing (defects) |

### Test cases by module
| Module | 225096H | 224164H |
|---|---|---|
| Sales | API 001-015 · UI 001-015 | – |
| Buy Plant | – | API 016-024 · UI 016-025 |
| My Purchases | – | API 025-030 · UI 026-030 |

### Failing tests (defects found in Task 3)
These 8 tests of 224164H fail because the app has a defect, not because of the tests.
Each one is tagged with its defect ID (for example `@BUG-002`).

| Test case | What goes wrong | Defect |
|---|---|---|
| TC_S1_API_019, TC_S1_API_029, TC_S1_API_030, TC_S1_UI_018 | A Client purchase does not reduce the plant's stock | BUG-002 |
| TC_S1_API_026, TC_S1_UI_027 | My Purchases shows other Clients' purchases | BUG-001 |
| TC_S1_UI_021 | Quantity 0 shows "Quantity must be at least 1" | BUG-003 |
| TC_S1_UI_028 | My Purchases shows the purchase time in UTC, not Sri Lanka time | BUG-005 (225096H's report) |
| TC_S1_UI_027 | A newly registered Client cannot log in | BUG-03 (Section 3 report) |

These 2 Sales tests of 225096H fail because the app does not match the written test case. They have no defect ID:

| Test case | Expected in the test case | What the app does |
|---|---|---|
| TC_S1_UI_005 | The message "soldFrom must be on or before soldTo" | The page shows "“Sold to” must be on or after “Sold from”" |
| TC_S1_API_012 | The sold date filter uses UTC days | The filter uses Sri Lanka days, so the test fails when run between 00:00 and 05:30 Sri Lanka time |

### Run Section 1
```bash
npm install                    # first time only
npm run test:section1          # all Section 1 tests
npm run test:225096H           # only the tests of 225096H (30)
npm run test:224164H           # only the tests of 224164H (30)
npm run test:allure:section1   # run Section 1 and build the Allure report
npm run allure:open            # open the Allure report
```
TC_S1_API_026 needs a second Client account, created once when the app starts.
Full details (setup, accounts, project structure, how the tests are written):
[docs/SECTION1.md](docs/SECTION1.md)

## Section 2 – Plant Management, Plant Catalog, Plant Details
**Members:** 224158T · **Test cases:** `TestCaseDocument_Plant_Section2_v0.1.xlsx`

### Results
| Member | Test cases | Automated | Result |
|---|---|---|---|
| 224158T | PLT-API-01 to 15, PLT-UI-01 to 15 | 30 | 27 passing, 3 failing |

The 2 bug reports are automated as well (2 extra scenarios). They fail until the defects are fixed.

### Test cases by module
| Module | 224158T |
|---|---|
| Plant Management | API 01-06, 08-13, 15 · UI 01-10 |
| Plant Catalog | API 07 · UI 11-13 |
| Plant Details | API 14 · UI 14, 15 |

### Failing tests
Each reported defect is tagged with its ID from the Section 2 bug report (for example `@S2-BUG-001`).

| Test case | What goes wrong | Defect |
|---|---|---|
| PLT-UI-11 | The catalog shows "In Stock" and an enabled Buy button for a plant with quantity 0 | S2-BUG-001 |
| PLT-UI-02 | The Plants page shows the "Low" badge at quantity 5 | S2-BUG-002 |
| PLT-UI-01 | Fails at the page 2 check | Being checked by 224158T |

### Run Section 2
```bash
npm install                    # first time only
npm run test:section2          # all 30 test cases + the 2 bug reports
npm run test:plants            # only the 30 test cases
npm run test:plant-bugs        # only the 2 bug reports
npm run test:allure:section2   # run Section 2 and build the Allure report
```
Full details: [docs/SECTION2.md](docs/SECTION2.md)

---

## Section 3 – Category Management, User Management, Registration, Dashboard
**Members:** 225063F, 225105M · **Test cases:** `IS4600_Task3_Section3_TestCases_v0.6_225063F_225105M.xlsx`

### Results
| Member | Test cases | Automated | Result |
|---|---|---|---|
| 225063F | TC_S3_API_001-015, TC_S3_UI_001-015 | 30 | ✅ 30 passing |
| 225063F | Bug reports BUG-01, BUG-02 | 2 | 2 failing (defects) |
| 225105M | TC_S3_API_016-030, TC_S3_UI_016-030 | 30 | 26 passing, 4 failing (defects) |
| **Total** | | **62** | **56 passing, 6 failing** |

The 2 bug reports of 225063F are automated as well (2 extra scenarios). They fail until the defects are fixed.

### Test cases by module
| Module | 225063F | 225105M |
|---|---|---|
| Category Management | API 001-003, 010-013 · UI 001-003, 006, 011-013 | API 017, 027-030 · UI 017, 026-029 |
| User Management | API 004, 014 · UI 005, 014 | API 016, 023-026 · UI 016, 018, 022-025 |
| Registration | API 005-009 · UI 004, 007-010 | API 019-022 · UI 019-021 |
| Dashboard | API 015 · UI 015 | API 018 · UI 030 |

### Failing tests (defects found in Task 3)
These 6 tests fail because the app has a defect. The manual test run had the same results.
Each one is tagged with its defect ID (for example `@BUG-03`).

| Test case | What goes wrong | Defect |
|---|---|---|
| TC_S3_API_026 | A newly registered Client cannot log in ("User not found") | BUG-03 |
| TC_S3_UI_018 | A newly registered Client cannot log in, so the Client session cannot start | BUG-03 |
| TC_S3_UI_023 | Cancel in the "Deactivate user" dialog still deactivates the user | BUG-01 |
| TC_S3_UI_030 | The Plants page shows the "Low" badge at quantity 5, so it does not match the Dashboard | EXTRA-02 |
| BUG-01 (225063F) | Cancel in the "Deactivate user" dialog still sends the deactivate request | BUG-01 |
| BUG-02 (225063F) | "View users" on the Dashboard opens the Plants page instead of the Users page | BUG-02 |

### Run Section 3
```bash
npm install                 # first time only
npm run test:section3       # all Section 3 tests (60 + 2 bug reports)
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

## Jenkins (CI) with Allure Report
Jenkins runs the tests automatically, so nobody has to type the commands. When code is pushed to GitHub,
Jenkins starts the app, runs the tests and shows the **Allure Report** on the build page.
Use **Build with Parameters** to run all sections or only one.

```bash
brew install jenkins-lts                        # once
cp jenkins/local.env.example jenkins/local.env  # once, then edit it
./jenkins/start-jenkins.sh                      # starts Jenkins on http://localhost:8090
```
Full details (pipeline steps, settings, build colours): [docs/JENKINS.md](docs/JENKINS.md)
