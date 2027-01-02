// Section 2 (224158T) - labels every Section 2 scenario (tag @section2) for the Allure Report, in the same
// way as the other sections: epic = section, feature = module, story = UI/API tests, owner = tester.
import { Before } from "@badeball/cypress-cucumber-preprocessor";
import * as allure from "allure-cypress";

// Feature tag -> Allure feature name.
const FEATURES = {
  PlantManagement: "Plant Management",
  PlantCatalog: "Plant Catalog",
  PlantDetails: "Plant Details",
};

Before({ tags: "@section2" }, ({ pickle }) => {
  const tags = pickle.tags.map((t) => t.name.replace(/^@/, ""));
  const layer = tags.includes("UI") ? "UI" : tags.includes("API") ? "API" : null;
  const featureTag = tags.find((t) => t in FEATURES);
  const defects = tags.filter((t) => t.startsWith("S2-BUG-"));
  const testCase = tags.find((t) => t.startsWith("PLT-")) || defects[0];
  const tester = tags.find((t) => /^\d{6}[A-Z]$/.test(t));

  allure.epic("Section 2");
  if (featureTag) allure.feature(FEATURES[featureTag]);
  if (layer) {
    allure.story(`${layer} tests`);
    allure.layer(layer);
  }
  if (testCase) allure.testCaseId(testCase);
  if (tester) allure.owner(tester);
  allure.tags(...tags);
  // A defect from Bug_Report_Plant_Section2 is shown as an issue link on the test.
  defects.forEach((defect) => allure.issue(`#${defect}`, defect));
});
