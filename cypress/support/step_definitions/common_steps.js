import { Before, Given } from "@badeball/cypress-cucumber-preprocessor";
import { ctx, resetContext } from "../context";

Before(() => resetContext());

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
