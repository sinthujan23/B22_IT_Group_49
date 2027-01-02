import { defineConfig } from "allure";

// Allure Report configuration: `npm run allure:generate` reads results from allure-results/ into allure-report/.
export default defineConfig({
  name: "IS4600 Section 3 (225063F, 225105M) - QA Training App",
  output: "./allure-report",
  plugins: {
    awesome: {
      options: {
        reportLanguage: "en",
        groupBy: ["epic", "feature", "story"],
      },
    },
  },
});
