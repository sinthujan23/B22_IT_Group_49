// Section 1 (224164H) - runs before every Section 1 scenario (tag @section1): clears the Section 1
// data and labels the test for the Allure Report, in the same way as allure_hooks.js does for Section 3:
// epic = section, feature = module, story = UI/API tests, owner = tester, test case ID = @TC_... tag.
import { Before } from "@badeball/cypress-cucumber-preprocessor";
import * as allure from "allure-cypress";
import { resetS1 } from "../section1/context_224164H";

// Feature tag -> Allure feature name.
const FEATURES = {
  BuyPlant: "Buy Plant",
  MyPurchases: "My Purchases",
};

Before({ tags: "@section1" }, ({ pickle }) => {
  resetS1();

  const tags = pickle.tags.map((t) => t.name.replace(/^@/, ""));
  const layer = tags.includes("UI") ? "UI" : tags.includes("API") ? "API" : null;
  const featureTag = tags.find((t) => t in FEATURES);
  const testCase = tags.find((t) => /^TC_/.test(t));
  const tester = tags.find((t) => /^\d{6}[A-Z]$/.test(t));
  const defects = tags.filter((t) => t.startsWith("BUG-") || t.startsWith("DEFECT-"));

  allure.epic("Section 1");
  if (featureTag) allure.feature(FEATURES[featureTag]);
  if (layer) {
    allure.story(`${layer} tests`);
    allure.layer(layer);
  }
  if (testCase) allure.testCaseId(testCase);
  if (tester) allure.owner(tester);
  allure.tags(...tags);
  // A known defect from the Section 1 bug report is shown as an issue link on the test.
  defects.forEach((defect) => allure.issue(`#${defect}`, defect));
});
