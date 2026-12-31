const { defineConfig } = require("cypress");
const createBundler = require("@bahmutov/cypress-esbuild-preprocessor");
const { addCucumberPreprocessorPlugin } = require("@badeball/cypress-cucumber-preprocessor");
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
      await addCucumberPreprocessorPlugin(on, config);
      on("file:preprocessor", createBundler({ plugins: [createEsbuildPlugin(config)] }));
      on("task", { deleteUsers });
      return config;
    },
  },
});
