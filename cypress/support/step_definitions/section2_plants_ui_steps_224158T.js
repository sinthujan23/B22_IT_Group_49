import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx } from "../context";

// Section 2 (224158T): Admin App - Plants list and Add / Edit Plant (SRS 6.4).

const RED = "rgb(220, 53, 69)"; // validation messages are shown in red below the field
const PAGE_SIZE = 10;
const byId = (id) => `[data-testid="${id}"]`;
const rows = `${byId("plants-table")} tbody tr[data-id]`;
const nameCells = `${rows} td.plant-name`;
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const rowOf = (name) => cy.contains(nameCells, new RegExp(`^${escape(name)}$`)).parent("tr");
const textOf = ($els) => [...$els].map((el) => el.textContent.trim());
const number = (text) => Number(text.replace(/,/g, ""));

const FIELDS = { Name: "plant-name", Category: "plant-category", Price: "plant-price", Quantity: "plant-quantity" };

function searchPlants(text) {
  // The page shows the search in its URL when the new list is requested.
  cy.get(byId("plant-search")).clear().type(text);
  cy.get(byId("plant-search-button")).click();
  cy.location("search").should("include", "search=");
}

// ---------- navigation ----------

When("the Admin opens the Plants page", () => {
  cy.visitAsAdmin("/admin/plants");
  cy.get(byId("page-title")).should("have.text", "Plants");
  cy.get(`${byId("plants-table")} tbody`).should("not.contain.text", "Loading"); // the first list has arrived
});

When("the Admin opens the Add Plant page", () => {
  cy.visitAsAdmin("/admin/plants/add");
  cy.get(byId("page-title")).should("have.text", "Add Plant");
  cy.get(byId("plant-form")).should("be.visible");
});

Then("the Admin is on the Plants page", () => {
  cy.location("pathname").should("eq", "/admin/plants");
});

Then("the Admin stays on the Add Plant page", () => {
  cy.location("pathname").should("eq", "/admin/plants/add");
});

// ---------- list: paging, search, filter ----------

/** For a sub-category. */
When("the Admin filters plants by category {string}", (category) => {
  cy.then(() => cy.get(byId("plant-category-filter")).select(String(ctx.ids[category])));
  // Wait for the filtered list, otherwise the next step could still use the old one.
  cy.get(`${rows} .category-sub`).should(($subs) => {
    expect([...new Set(textOf($subs))], "categories listed").to.deep.eq([category]);
  });
});

When("the Admin searches plants for {string}", (text) => searchPlants(text));

When("the Admin goes to page {int} of the plant list", (page) => {
  cy.get(byId("pagination")).contains("button", new RegExp(`^${page}$`)).click();
  cy.get(`${byId("pagination")} .page-item.active`).should("have.text", String(page));
});

Then("the plant list shows {int} plants sorted by name A-Z", (count) => {
  cy.get(nameCells).should(($cells) => {
    const names = textOf($cells);
    expect(names, "plants on this page").to.have.length(count);
    expect(names, "sorted by name").to.deep.eq(
      [...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }))
    );
  });
});

Then("every listed plant shows its category, a price with 2 decimals and a quantity", () => {
  cy.get(rows).each(($row) => {
    expect($row.find(".category-sub").text().trim(), "category").not.to.eq("");
    expect($row.find(".plant-price").text().trim(), "price").to.match(/^[\d,]+\.\d{2}$/);
    expect($row.find(".quantity-value").text().trim(), "quantity").to.match(/^[\d,]+$/);
  });
});

Then("the plant {string} is listed", (name) => {
  rowOf(name).should("be.visible");
});

Then("the plant {string} is not listed", (name) => {
  cy.get(byId("plants-table")).should(($table) => {
    expect(textOf($table.find("td.plant-name")), "listed plants").not.to.include(name);
  });
});

Then("no plants are listed and {string} is displayed", (text) => {
  cy.get(byId("plants-empty")).should("be.visible").and("have.text", text);
  cy.get(rows).should("not.exist");
});

Then("the plant {string} is listed with price {string} and quantity {string}", (name, price, quantity) => {
  searchPlants(name);
  rowOf(name).find(".plant-price").should("have.text", price);
  rowOf(name).find(".quantity-value").should("have.text", quantity);
});

// ---------- list: Low badge ----------

Then("{string} with quantity {int} shows the Low badge", (name, quantity) => {
  searchPlants(name);
  rowOf(name).find(".quantity-value").should("have.text", String(quantity));
  rowOf(name).find(".badge-low").should("be.visible").and("have.text", "Low");
});

Then("{string} with quantity {int} does not show the Low badge", (name, quantity) => {
  searchPlants(name);
  // Checked on the row itself, so the step cannot pass when the plant is not listed at all.
  rowOf(name).should(($row) => {
    expect($row.find(".quantity-value").text(), `${name} quantity`).to.eq(String(quantity));
    expect($row.find(".badge-low").length, `Low badges shown for ${name}`).to.eq(0);
  });
});

// ---------- list: sorting ----------

const COLUMNS = {
  Name: { field: "name", cell: "td.plant-name", read: (t) => t.toLowerCase() },
  Price: { field: "price", cell: "td.plant-price", read: number },
  Quantity: { field: "quantity", cell: ".quantity-value", read: number },
};

When("the Admin clicks the {word} column header of the plant list", (column) => {
  cy.get(`${byId("plants-table")} th[data-sort="${COLUMNS[column].field}"] .sort-link`).click();
});

/** Checks the sort arrow, and that the page shows the first plants of ALL plants in that order. */
Then("the plant list is sorted by {word} {word}", (column, direction) => {
  const { field, cell, read } = COLUMNS[column];
  const sign = direction === "ascending" ? 1 : -1;
  const compare = (a, b) => (typeof a === "string" ? a.localeCompare(b, "en") : a - b) * sign;
  cy.allPlants().then((plants) => {
    const expected = plants.map((p) => read(String(p[field]))).sort(compare).slice(0, PAGE_SIZE);
    cy.get(`${byId("plants-table")} th[data-sort="${field}"]`).should("have.attr", "aria-sort", direction);
    cy.get(`${rows} ${cell}`).should(($cells) => {
      expect(textOf($cells).map(read), `${column} column`).to.deep.eq(expected);
    });
  });
});

// ---------- list: row actions ----------

When("the Admin clicks Delete on the plant {string}", (name) => {
  rowOf(name).find(".btn-delete").click();
});

When("the Admin clicks Edit on the plant {string}", (name) => {
  rowOf(name).find(".btn-edit").click();
  cy.get(byId("page-title")).should("have.text", "Edit Plant");
  cy.get(byId("plant-form")).should("be.visible");
  cy.get(byId("plant-name")).should("have.value", name);
});

// ---------- add / edit form ----------

const enter = (label, value) => {
  expect(FIELDS, "known plant field").to.have.property(label);
  if (label === "Category") {
    cy.then(() => cy.get(byId(FIELDS.Category)).select(String(ctx.ids[value])));
  } else {
    cy.get(byId(FIELDS[label])).clear().type(value);
  }
};

/** Table of field | value. Values in "quotes" keep their leading and trailing spaces. */
When("the Admin enters the plant details:", (table) => {
  Object.entries(table.rowsHash()).forEach(([label, value]) => enter(label, value.replace(/^"(.*)"$/, "$1")));
});

When("the Admin changes the plant {word} to {string}", (label, value) => enter(label, value));

When("the Admin saves the plant", () => {
  cy.get(byId("plant-save")).click();
});

Then("the error {string} is shown in red below the plant {word}", (message, label) => {
  cy.get(byId(`${FIELDS[label]}-error`))
    .should("be.visible")
    .and("have.text", message)
    .and("have.css", "color", RED);
});
