// Category Management UI steps added for the test cases of 225105M.
import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx } from "../context";

const RED = "rgb(220, 53, 69)"; // validation messages are shown in red (SRS 6.3.2)
const rows = '[data-testid="categories-table"] tbody tr';
const MAIN = "—"; // the Parent column of a main category
const byName = (a, b) => a.localeCompare(b, "en", { sensitivity: "base" });

const readRows = ($rows) =>
  [...$rows].map((tr) => ({
    name: tr.querySelector("td.category-name")?.textContent.trim(),
    parent: tr.querySelector("td.category-parent")?.textContent.trim(),
  }));

/** Searches the list for the name and waits until only matching categories are shown. */
const searchCategories = (name) => {
  cy.get('[data-testid="category-search"]').clear().type(name);
  cy.get('[data-testid="category-search-button"]').click();
  cy.get(rows).should(($rows) => {
    const names = readRows($rows).map((r) => r.name).filter(Boolean);
    expect(names.length, "rows shown after the search").to.be.greaterThan(0);
    names.forEach((n) => expect(n.toLowerCase(), "row matches the search").to.contain(name.toLowerCase()));
  });
};

const rowOf = (name) => cy.contains(`${rows} td.category-name`, new RegExp(`^${name}$`)).parent("tr");

// ---------- edit page with an unknown id ----------

When("the Admin types {string} in the address bar", (path) => {
  cy.visitAsAdmin(path);
});

Then("the Edit Category page shows {string}", (text) => {
  cy.get('[data-testid="category-not-found"]').should("be.visible").and("have.text", text);
});

Then("a {string} button leads back to the Categories list", (label) => {
  cy.get('[data-testid="back-to-categories"]')
    .should("be.visible")
    .and("have.text", label)
    .and("have.attr", "href", "/admin/categories");
});

Then("no category form is shown", () => {
  cy.get('[data-testid="category-form"]').should("not.be.visible");
  cy.get('[data-testid="category-name"]').should("have.value", "");
});

// ---------- delete ----------

When("the Admin clicks Delete on the {string} row", (name) => {
  searchCategories(name);
  rowOf(name).find(".btn-delete").should("contain.text", "Delete").click();
});

Then("the error message {string} is shown", (message) => {
  cy.get('[data-testid="page-alert"] .alert-danger').should("be.visible").and("contain.text", message);
});

Then("{string} is no longer listed on the Categories page", (name) => {
  cy.get('[data-testid="page-alert"] .alert').should("be.visible");
  // the list is reloaded after the message, so wait for the new rows
  cy.get('[data-testid="categories-table"] tbody').should(($tbody) => {
    const names = [...$tbody.find("td.category-name")].map((td) => td.textContent.trim());
    expect(names, "categories listed").not.to.include(name);
  });
});

Then("{string} is still listed on the Categories page", (name) => {
  cy.get('[data-testid="page-alert"] .alert').should("be.visible");
  rowOf(name).should("be.visible");
});

// ---------- edit form ----------

Then("the error {string} is shown in red below Parent Category", (message) => {
  cy.get('[data-testid="category-parent-error"]')
    .should("be.visible")
    .and("have.text", message)
    .and("have.css", "color", RED);
});

Then("the Admin stays on the Edit Category page for {string}", (name) => {
  cy.then(() => cy.location("pathname").should("eq", `/admin/categories/edit/${ctx.ids[name]}`));
  cy.get('[data-testid="page-title"]').should("have.text", "Edit Category");
});

// ---------- sorting by Parent ----------

When("the Admin opens the Categories page with {int} rows per page", (size) => {
  cy.visitAsAdmin(`/admin/categories?size=${size}`);
  cy.get('[data-testid="page-title"]').should("have.text", "Categories");
  // every category is on this one page
  cy.get('[data-testid="list-summary"]').should(($s) => {
    const total = Number(($s.text().match(/of (\d+) categor/) || [])[1]);
    expect(total, "categories in total").to.be.greaterThan(0);
    expect(Cypress.$(rows).length, "all categories shown on one page").to.eq(total);
  });
});

When("the Admin clicks the Parent column header", () => {
  cy.get('[data-testid="categories-table"] th[data-sort="parent"] .sort-link').click();
});

Then("the Parent header shows the {word} sort arrow", (direction) => {
  cy.get('[data-testid="categories-table"] th[data-sort="parent"]').should("have.attr", "aria-sort", direction);
  cy.get('[data-testid="categories-table"] th[data-sort="parent"] .sort-icon')
    .should("be.visible")
    .and("have.class", direction === "ascending" ? "bi-arrow-up" : "bi-arrow-down");
});

Then("main categories are listed first, then sub-categories by parent name from A to Z", () => {
  cy.get(rows).should(($rows) => {
    const list = readRows($rows);
    const firstSub = list.findIndex((r) => r.parent !== MAIN);
    expect(firstSub, "main categories come first").to.be.greaterThan(0);
    const subs = list.slice(firstSub);
    expect(subs.filter((r) => r.parent === MAIN), "main categories after the first sub-category").to.be.empty;
    const parents = subs.map((r) => r.parent);
    expect(parents, "sub-categories ordered by parent name A to Z").to.deep.eq([...parents].sort(byName));
  });
});

Then("sub-categories are listed first by parent name from Z to A, then main categories", () => {
  cy.get(rows).should(($rows) => {
    const list = readRows($rows);
    const firstMain = list.findIndex((r) => r.parent === MAIN);
    expect(firstMain, "sub-categories come first").to.be.greaterThan(0);
    expect(list.slice(firstMain).filter((r) => r.parent !== MAIN), "sub-categories after the first main category")
      .to.be.empty;
    const parents = list.slice(0, firstMain).map((r) => r.parent);
    expect(parents, "sub-categories ordered by parent name Z to A").to.deep.eq([...parents].sort(byName).reverse());
  });
});

Then("the sub-category {string} of {string} is listed before {string} of {string}", (a, aParent, b, bParent) => {
  cy.get(rows).should(($rows) => {
    const list = readRows($rows);
    const first = list.findIndex((r) => r.name === a && r.parent === aParent);
    const second = list.findIndex((r) => r.name === b && r.parent === bParent);
    expect(first, `${a} (${aParent}) is listed`).to.be.greaterThan(-1);
    expect(second, `${b} (${bParent}) is listed`).to.be.greaterThan(-1);
    expect(first, `${a} (${aParent}) before ${b} (${bParent})`).to.be.lessThan(second);
  });
});
