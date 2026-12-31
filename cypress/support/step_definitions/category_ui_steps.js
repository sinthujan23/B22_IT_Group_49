import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx } from "../context";

const RED = "rgb(220, 53, 69)"; // validation messages are shown in red (SRS 6.3.2)
const rows = '[data-testid="categories-table"] tbody tr';

// ---------- navigation ----------

When("the Admin opens the Categories page", () => {
  cy.visitAsAdmin("/admin/categories");
  cy.get('[data-testid="page-title"]').should("have.text", "Categories");
});

When("the Admin opens the Add Category page", () => {
  cy.visitAsAdmin("/admin/categories/add");
  cy.get('[data-testid="page-title"]').should("have.text", "Add Category");
});

When("the Admin opens the Edit Category page for {string}", (name) => {
  cy.then(() => cy.visitAsAdmin(`/admin/categories/edit/${ctx.ids[name]}`));
  cy.get('[data-testid="page-title"]').should("have.text", "Edit Category");
});

// ---------- list page ----------

When("the Admin searches categories for {string}", (text) => {
  cy.get('[data-testid="category-search"]').clear().type(text);
  cy.get('[data-testid="category-search-button"]').click();
});

Then("the categories {string} and {string} are listed", (a, b) => {
  cy.get(`${rows} td:nth-child(2)`).should(($names) => {
    const names = [...$names].map((td) => td.innerText.trim());
    expect(names).to.include.members([a, b]);
  });
});

Then("no category rows are shown and {string} is displayed", (text) => {
  cy.get('[data-testid="categories-table"] tbody').should("have.text", text).find("tr").should("have.length", 1);
});

Then("the list summary is empty", () => {
  cy.get('[data-testid="list-summary"]').should(($s) => expect($s.text().trim()).to.eq(""));
});

Then("the Admin is on the Categories page", () => {
  cy.location("pathname").should("eq", "/admin/categories");
});

Then("the message {string} is shown", (message) => {
  cy.get('[data-testid="page-alert"]').should("contain.text", message);
});

Then("no message is shown", () => {
  cy.get('[data-testid="page-alert"]').should(($a) => expect($a.text().trim()).to.eq(""));
});

Then("the category {string} is listed with parent {string}", (name, parent) => {
  cy.get('[data-testid="category-search"]').clear().type(name);
  cy.get('[data-testid="category-search-button"]').click();
  cy.contains(rows, name).within(() => {
    cy.get("td").eq(1).should("have.text", name);
    cy.get("td").eq(2).should("have.text", parent);
  });
});

// ---------- add / edit form ----------

When("enters {string} as the Category Name", (name) => {
  cy.get('[data-testid="category-name"]').clear().type(name);
});

When("selects {string} as the Parent Category", (parent) => {
  cy.get('[data-testid="category-parent"]').should("contain", parent).select(parent);
});

When("clicks Save", () => {
  cy.get('[data-testid="category-save"]').click();
});

When("clicks Cancel", () => {
  cy.get('[data-testid="category-cancel"]').click();
});

Then("the error {string} is shown in red below Category Name", (message) => {
  cy.get('[data-testid="category-name-error"]')
    .should("be.visible")
    .and("have.text", message)
    .and("have.css", "color", RED);
});

Then("the Admin stays on the Add Category page", () => {
  cy.location("pathname").should("eq", "/admin/categories/add");
});

const parentOptions = () =>
  cy
    .get('[data-testid="category-parent"] option')
    .should("have.length.greaterThan", 1)
    .then(($o) => [...$o].map((o) => o.text.trim()));

Then("the Parent Category dropdown includes {string} and {string}", (a, b) => {
  parentOptions().should("include.members", [a, b]);
});

Then("the Parent Category dropdown does not include {string}", (name) => {
  parentOptions().should("not.include", name);
});

Then("the Parent Category dropdown lists only main categories", () => {
  cy.then(() => cy.api("GET", "/api/admin/categories?size=100", undefined, ctx.adminToken)).then((res) => {
    const mains = res.body.data.content.filter((c) => c.parentId === null).map((c) => c.name);
    parentOptions().then((opts) => opts.slice(1).forEach((o) => expect(mains, `"${o}" is a main category`).to.include(o)));
  });
});
