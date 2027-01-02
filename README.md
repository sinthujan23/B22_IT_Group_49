# B22_IT_Group_49 – IS4600 IT Quality Assurance

Group assignment for **IS4600 IT Quality Assurance** – Group **49**.
Test automation of the **QA Training App** (plant store: Admin App, Client App and API) against **SRS v2.2**.

**Framework:** Cucumber (Gherkin) + Cypress

## Branches
Each section is automated on its own branch and merged into `main` when it is finished.

| Branch | Section | Owner | Status |
|---|---|---|---|
| `section3/225063F-automation` | Section 3 – Category Management, User Management, Registration, Dashboard | 225063F | Merged into `main` |
| `section3/225105M-automation` | Section 3 | 225105M | Merged into `main` |
| `section1/<index>-automation` | Section 1 | – | – |
| `section2/<index>-automation` | Section 2 | – | – |

## Sections
- **Section 3** – Category Management, User Management, Registration, Dashboard (225063F, 225105M):
  setup, how to run, test cases and results are in [docs/SECTION3.md](docs/SECTION3.md).

## Running a branch
1. Start the QA Training App (`java -jar qa-training-app.jar`) so it runs at `http://localhost:8080`.
2. Check out the branch (Section 3 is on `main`), then run `npm install` and `npm test`.

See the section documents above for details.
