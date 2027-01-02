// Section 1 (225096H) - Steps for the Sales UI feature (TC_S1_UI_001 to TC_S1_UI_015). Selectors use the
// data-testid attributes and cell classes that the Admin App pages provide.
import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { s1, plant, client } from "../section1/context_224164H";
import { uniqueSuffix } from "../section1/helpers_224164H";
import { sortedByName } from "../section1/sales_helpers_225096H";

const RED = "rgb(220, 53, 69)"; // validation messages are shown in red below the field
const byTestId = (id) => cy.get(`[data-testid="${id}"]`);
const plantCells = "#sales-body td.sale-plant";
const textOf = ($els) => [...$els].map((el) => el.textContent.trim());

/** The Sales list row of a plant created in this scenario. */
const saleRow = (baseName) => cy.contains(plantCells, plant(baseName).name).parent("tr");

/** Does something that reloads the Sales list, and waits until the page has received the new list. */
function andWaitForSales(action) {
  cy.intercept("GET", "/api/admin/sales?*").as("salesList");
  action();
  cy.wait("@salesList");
  cy.get("#sales-body").should("not.contain", "Loading");
}

function searchSales(text) {
  byTestId("sale-search").clear().type(text);
  andWaitForSales(() => byTestId("sale-search-button").click());
}

// ---------- Opening pages ----------

When("the Admin opens the Sales page", () => {
  andWaitForSales(() => cy.visitAsAdmin("/admin/sales"));
  byTestId("page-title").should("have.text", "Sales");
});

When("the Admin opens the Sales page with Admin sales only and {int} rows per page", (size) => {
  andWaitForSales(() => cy.visitAsAdmin(`/admin/sales?customerType=ADMIN&size=${size}`));
});

When("the Admin opens the Sell Plant page", () => {
  cy.intercept("POST", "/api/admin/sales").as("newSale");
  cy.visitAsAdmin("/admin/sales/new");
  byTestId("sell-form").should("be.visible");
});

When("the Admin clicks the Sell Plant button", () => {
  byTestId("sell-plant").click();
});

// ---------- Sales list: search, filter, sort, delete ----------

When("the Admin searches the sales for {string}", (text) => searchSales(text));

When("the Admin searches the sales for the plant {string}", (baseName) => searchSales(plant(baseName).name));

When("the Admin searches the sales for a text that matches no sale", () => searchSales(`no-sale-${uniqueSuffix()}`));

When("the Admin filters the sales by customer type {string}", (type) => {
  andWaitForSales(() => byTestId("sale-customer-type").select(type));
});

When("the Admin enters the sold dates from {string} to {string} and clicks Search", (from, to) => {
  byTestId("sale-sold-from").type(from);
  byTestId("sale-sold-to").type(to);
  byTestId("sale-search-button").click();
});

When("the Admin sorts the sales by Total price ascending", () => {
  andWaitForSales(() => cy.get('#sales-table th[data-sort="totalPrice"] .sort-link').click());
  cy.get('#sales-table th[data-sort="totalPrice"]').should("have.attr", "aria-sort", "ascending");
});

When("the Admin clicks Delete on the sale of {string}", (baseName) => {
  saleRow(baseName).find(".btn-delete").click();
});

Then("a prompt asks to confirm deleting the sale of {string}", (baseName) => {
  byTestId("confirm-dialog").should("be.visible");
  byTestId("confirm-message").should("contain.text", "delete the sale").and("contain.text", plant(baseName).name);
});

// ---------- Sales list: checks ----------

Then("the sales table has these columns:", (table) => {
  const expected = table.raw().map(([header]) => header);
  cy.get("#sales-table thead th").should(($headers) => {
    expect(textOf($headers), "column headers").to.deep.eq(expected);
  });
});

function checkSaleRow(baseName, quantity, total, customer) {
  saleRow(baseName).within(() => {
    cy.get(".sale-quantity").should("have.text", quantity);
    cy.get(".sale-total").should("have.text", total);
    cy.get(".sale-customer").should("have.text", customer);
  });
}

Then(
  "the sale row for {string} shows quantity {string}, total {string} and customer {string}",
  (baseName, quantity, total, customer) => checkSaleRow(baseName, quantity, total, customer),
);

Then(
  "the sale row for {string} shows quantity {string}, total {string} and Client A's username",
  (baseName, quantity, total) => checkSaleRow(baseName, quantity, total, client("A").user.username),
);

Then("every sale row has a Delete action", () => {
  cy.get("#sales-body tr").each(($row) => {
    expect($row.find(".btn-delete").text().trim(), "row action").to.eq("Delete");
  });
});

Then("a sale row for {string} is shown", (baseName) => {
  saleRow(baseName).should("exist");
});

Then("no sale row for {string} is shown", (baseName) => {
  cy.get("#sales-body").should(($body) => {
    expect(textOf($body.find("td.sale-plant")), "plants in the list").not.to.include(plant(baseName).name);
  });
});

Then("every sale row has a plant name containing {string} in any letter case", (text) => {
  cy.get(plantCells).should(($cells) => {
    const others = textOf($cells).filter((name) => !name.toLowerCase().includes(text.toLowerCase()));
    expect(others, `plants without "${text}"`).to.deep.eq([]);
  });
});

Then("every sale row has the customer {string}", (customer) => {
  cy.get("#sales-body td.sale-customer").should(($cells) => {
    expect([...new Set(textOf($cells))], "customers in the list").to.deep.eq([customer]);
  });
});

Then("the customer type filter shows {string}", (type) => {
  byTestId("sale-customer-type").find("option:selected").should("have.text", type);
});

Then("the sale rows for {string}, {string} and {string} appear in that order", (first, second, third) => {
  const expected = [first, second, third].map((baseName) => plant(baseName).name);
  cy.get(plantCells).should(($cells) => {
    const own = textOf($cells).filter((name) => expected.includes(name));
    expect(own, "order of this scenario's sales").to.deep.eq(expected);
  });
});

Then("the sale rows are in order of total price, lowest first", () => {
  cy.get("#sales-body td.sale-total").should(($cells) => {
    const totals = textOf($cells).map((text) => Number(text.replace(/,/g, "")));
    expect(totals, "total prices").to.deep.eq([...totals].sort((a, b) => a - b));
  });
});

Then("the sales list is not filtered by sold date", () => {
  cy.location("search").should("not.contain", "soldFrom").and("not.contain", "soldTo");
});

/** The error may be at the top of the page or below the date fields, so both places are read. */
Then("the Sales page shows the error {string}", (message) => {
  cy.get('[data-testid="page-alert"], [data-testid="sale-sold-to-error"]').should(($places) => {
    const shown = textOf($places.filter(":visible")).filter(Boolean);
    expect(shown, "errors shown on the page").to.include(message);
  });
});

Then("the Sales page shows {string} and no sale rows", (message) => {
  byTestId("sales-empty").should("be.visible").and("have.text", message);
  cy.get(plantCells).should("not.exist");
});

Then("the Sell Plant button is available", () => {
  byTestId("sell-plant").should("be.visible").and("contain.text", "Sell Plant").and("have.attr", "href", "/admin/sales/new");
});

Then("the Admin is on the Sales page", () => {
  cy.location("pathname").should("eq", "/admin/sales");
  cy.get("#sales-body").should("not.contain", "Loading");
});

// ---------- Sell Plant page ----------

When("the Admin selects {string} with stock {int} to sell", (baseName, stock) => {
  byTestId("sell-plant-select").select(`${plant(baseName).name} (Stock: ${stock})`);
});

When("the Admin enters the sale quantity {string}", (quantity) => {
  byTestId("sell-quantity").clear().type(quantity);
});

When("the Admin clears the sale quantity", () => {
  byTestId("sell-quantity").clear().should("have.value", "");
});

When("the Admin submits the sale", () => {
  byTestId("sell-submit").click();
});

When("the Admin clicks Cancel on the Sell Plant page", () => {
  byTestId("sell-cancel").click();
});

Then("the Sell Plant page opens with a Plant dropdown, a Quantity field, Sell and Cancel", () => {
  cy.location("pathname").should("eq", "/admin/sales/new");
  byTestId("page-title").should("have.text", "Sell Plant");
  byTestId("sell-plant-select").should("be.visible");
  byTestId("sell-quantity").should("be.visible");
  byTestId("sell-submit").should("be.visible").and("contain.text", "Sell");
  byTestId("sell-cancel").should("be.visible").and("have.text", "Cancel");
});

/** The dropdown options, without "Select a plant". */
const plantOptions = () => cy.get('[data-testid="sell-plant-select"] option:not([value=""])');

Then("the Plant dropdown includes these options in this order:", (table) => {
  const expected = table.raw().map(([baseName, stock]) => `${plant(baseName).name} ${stock}`);
  const ownIds = Object.values(s1.plants).map((p) => String(p.id));
  plantOptions().should(($options) => {
    const own = textOf($options.filter((_, option) => ownIds.includes(option.value)));
    expect(own, "options of this scenario's plants").to.deep.eq(expected);
  });
});

Then("the Plant dropdown does not include {string}", (baseName) => {
  plantOptions().should(($options) => {
    const ids = [...$options].map((option) => option.value);
    expect(ids, `options include ${plant(baseName).name}`).not.to.include(String(plant(baseName).id));
  });
});

Then("the Plant dropdown is sorted by name", () => {
  plantOptions().should(($options) => {
    const names = textOf($options).map((label) => label.replace(/ \(Stock: \d+\)$/, ""));
    expect(names, "order of the options").to.deep.eq(sortedByName(names));
  });
});

Then("the error {string} is shown in red below the sale {word}", (message, field) => {
  const errorIds = { Plant: "sell-plant-error", Quantity: "sell-quantity-error" };
  expect(errorIds, "known Sell Plant field").to.have.property(field);
  byTestId(errorIds[field]).should("be.visible").and("have.text", message).and("have.css", "color", RED);
});

Then("the Admin stays on the Sell Plant page", () => {
  cy.location("pathname").should("eq", "/admin/sales/new");
});

Then("no sale was sent to the API", () => {
  cy.get("@newSale.all").should("have.length", 0);
});

// ---------- Plants page ----------

Then("the Plants page shows quantity {string} for {string}", (quantity, baseName) => {
  cy.visitAsAdmin(`/admin/plants?search=${encodeURIComponent(plant(baseName).name)}`);
  cy.contains('[data-testid="plants-table"] td.plant-name', plant(baseName).name)
    .parent("tr")
    .find(".quantity-value")
    .should("have.text", quantity);
});
