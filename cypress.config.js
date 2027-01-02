const { defineConfig } = require("cypress");
const createBundler = require("@bahmutov/cypress-esbuild-preprocessor");
const {
  addCucumberPreprocessorPlugin,
  afterScreenshotHandler,
  afterSpecHandler,
  afterRunHandler,
} = require("@badeball/cypress-cucumber-preprocessor");
const { allureCypress } = require("allure-cypress/reporter");
const { createEsbuildPlugin } = require("@badeball/cypress-cucumber-preprocessor/esbuild");
const mysql = require("mysql2/promise");

// Database of the QA Training App (Deployment Guide v1.2). Used only to remove test users before a
// registration test, because the app has no API for deleting users. Override with environment variables.
const DB = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "qa_training_app",
};

// The default accounts are never deleted.
const PROTECTED = ["admin", "user"];

/** Deletes test users (with their revoked tokens and purchases) by username or email, case-insensitive. */
async function deleteUsers({ usernames = [], emails = [] }) {
  const conn = await mysql.createConnection(DB);
  try {
    const [rows] = await conn.query(
      "SELECT id, username FROM users WHERE LOWER(username) IN (?) OR LOWER(email) IN (?)",
      [usernames.map((u) => u.toLowerCase()).concat(""), emails.map((e) => e.toLowerCase()).concat("")]
    );
    const ids = rows.filter((r) => !PROTECTED.includes(r.username.toLowerCase())).map((r) => r.id);
    if (ids.length) {
      await conn.query("DELETE FROM revoked_tokens WHERE user_id IN (?)", [ids]);
      await conn.query("DELETE FROM sales WHERE customer_id IN (?)", [ids]);
      await conn.query("DELETE FROM users WHERE id IN (?)", [ids]);
    }
    return ids.length;
  } finally {
    await conn.end();
  }
}

module.exports = defineConfig({
  e2e: {
    // QA Training App (Task 3 jar) running locally - see README.md
    baseUrl: "http://localhost:8080",
    specPattern: "cypress/e2e/features/**/*.feature",
    viewportWidth: 1300,
    viewportHeight: 850,
    video: false,
    screenshotOnRunFailure: true,
    async setupNodeEvents(on, config) {
      // Cypress keeps only ONE handler per event, and both the Cucumber preprocessor and Allure listen to
      // after:screenshot, after:spec and after:run. So the Cucumber plugin is told to skip those three, Allure
      // registers its handlers through a wrapper that holds them back, and the handlers below call both.
      await addCucumberPreprocessorPlugin(on, config, {
        omitAfterScreenshotHandler: true,
        omitAfterSpecHandler: true,
        omitAfterRunHandler: true,
      });
      const shared = ["after:screenshot", "after:spec", "after:run"];
      const allure = allureCypress(
        (event, handler) => (shared.includes(event) ? undefined : on(event, handler)),
        config,
        {
          resultsDir: "allure-results",
          environmentInfo: {
            Tester: "225063F, 225105M",
            "Base URL": config.baseUrl,
            Node: process.version,
          },
        }
      );
      on("after:screenshot", async (details) => {
        const result = await afterScreenshotHandler(config, details);
        allure.onAfterScreenshot(result);
        return result;
      });
      on("after:spec", async (spec, results) => {
        await afterSpecHandler(config, spec, results);
        allure.onAfterSpec(spec, results);
      });
      on("after:run", async (results) => {
        await afterRunHandler(config, results);
        allure.onAfterRun(results);
      });

      on("file:preprocessor", createBundler({ plugins: [createEsbuildPlugin(config)] }));
      on("task", { deleteUsers });
      return config;
    },
  },
});
