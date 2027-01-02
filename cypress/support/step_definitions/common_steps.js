import { After, Before, Given } from "@badeball/cypress-cucumber-preprocessor";
import { ctx, resetContext } from "../context";

Before(() => resetContext());

// TC_S3_API_014 deactivates the default Client account; switch it back on so other tests can use it.
After({ tags: "@TC_S3_API_014" }, () => {
  cy.getAdminToken();
  cy.ensureActiveClient("user");
});

// BUG-01 deactivates ruwan_01 while the defect is open; switch it back on.
After({ tags: "@BUG-01" }, () => {
  cy.getAdminToken();
  cy.ensureActiveClient("ruwan_01");
});

// ---------- preconditions (tokens are obtained through the API; login is not under test) ----------

Given("an Admin token has been obtained", () => {
  cy.getAdminToken();
});

Given("the Admin is logged in to the Admin App", () => {
  cy.getAdminToken();
});

Given("a Client token has been obtained for {string} with password {string}", (username, password) => {
  cy.getAdminToken();
  cy.getClientToken(username, password);
});

// ---------- test data ----------

Given("the main category {string} exists", (name) => {
  cy.ensureMainCategory(name);
});

Given("the sub-category {string} exists under {string}", (name, parent) => {
  cy.ensureSubCategory(name, parent);
});

Given("no category named {string} exists", (name) => {
  cy.deleteCategoriesNamed(name);
});

Given("no category with ID {int} exists", (id) => {
  cy.then(() => cy.api("GET", `/api/admin/categories/${id}`, undefined, ctx.adminToken)).its("status").should("eq", 404);
});

Given("the sub-category {string} has exactly 1 plant {string}", (sub, plant) => {
  cy.setOnlyPlant(plant, sub);
});

// ---------- users ----------

Given("the username {string} and email {string} are not registered", (username, email) => {
  cy.deleteUsers([username], [email]);
});

Given("the email {string} is not registered", (email) => {
  cy.deleteUsers([], [email]);
});

Given("the client {string} exists and is Active", (username) => {
  cy.then(() => cy.ensureActiveClient(username));
});

Given("the clients {string}, {string} and {string} exist", (a, b, c) => {
  cy.then(() => [a, b, c].forEach((u) => cy.ensureActiveClient(u)));
});

Given("the Client {string} is logged in to the Client App with password {string}", (username, password) => {
  cy.getAdminToken();
  cy.ensureActiveClient(username);
  cy.getClientToken(username, password);
});
