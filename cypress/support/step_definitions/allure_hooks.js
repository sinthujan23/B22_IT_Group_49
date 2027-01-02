// Allure Report: labels every scenario from its Cucumber tags, so the report groups the tests by
// feature (Category Management, User Management, ...) and by UI / API. Runs for every feature file.
// (Every Given/When/Then already shows as an Allure step, with its Cypress commands inside.)
import { Before } from "@badeball/cypress-cucumber-preprocessor";
import * as allure from "allure-cypress";

// Feature tag -> Allure feature name.
const FEATURES = {
  Categories: "Category Management",
  Users: "User Management",
  Registration: "Registration",
  Dashboard: "Dashboard",
};

// Section 1 and 2 scenarios (tags @section1, @section2) are labelled by their own section*_allure_hooks files instead.
Before({ tags: "not @section1 and not @section2" }, ({ pickle }) => {
  const tags = pickle.tags.map((t) => t.name.replace(/^@/, ""));
  const layer = tags.includes("UI") ? "UI" : tags.includes("API") ? "API" : null;
  const featureTag = tags.find((t) => t in FEATURES);
  const testCase = tags.find((t) => /^TC_/.test(t));
  const tester = tags.find((t) => /^\d{6}[A-Z]$/.test(t));

  allure.epic("Section 3");
  if (featureTag) allure.feature(FEATURES[featureTag]);
  if (layer) {
    allure.story(`${layer} tests`);
    allure.layer(layer);
  }
  if (testCase) allure.testCaseId(testCase);
  if (tester) allure.owner(tester);
  allure.tags(...tags);
});
