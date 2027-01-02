// Section 1 (225096H) - runs around every Sales scenario (tag @Sales). The other Allure labels (epic, story,
// owner, test case ID) and the reset of the Section 1 data come from section1_allure_hooks_224164H.js.
import { Before } from "@badeball/cypress-cucumber-preprocessor";
import * as allure from "allure-cypress";
import { removeScenarioData } from "../section1/sales_helpers_225096H";

let isSalesScenario = false;

Before({ tags: "@section1 and @Sales" }, () => {
  isSalesScenario = true;
  allure.feature("Sales");
});

// Cucumber's After hook is skipped when a scenario fails, which would leave its plants and sales behind.
// Mocha's afterEach always runs. It runs for the other sections' scenarios too, so those are left alone here.
afterEach(() => {
  if (!isSalesScenario) return;
  isSalesScenario = false;
  cy.then(() => removeScenarioData());
});
