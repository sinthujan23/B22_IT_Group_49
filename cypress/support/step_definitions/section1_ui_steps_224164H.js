// Section 1 (224164H) - Steps for the UI features (TC_S1_UI_016 to TC_S1_UI_030). Selectors use the data-testid
// attributes that the Client App pages provide.
import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { s1, plant, client, ACCOUNTS } from "../section1/context_224164H";
import { s1VisitAsClient, s1LoginOnClientPage } from "../section1/helpers_224164H";

const byTestId = (id) => cy.get(`[data-testid="${id}"]`);

/** The My Purchases table row whose plant link is the given plant. */
function purchaseRow(baseName) {
  return cy.contains("#purchases-body tr td.purchase-plant a.plant-link", plant(baseName).name).parents("tr");
}

// ---------- Opening pages ----------

When("Client A opens the Buy Plant page for {string}", (baseName) => {
  s1VisitAsClient(`/client/plants/${plant(baseName).id}/buy`, client("A"));
  byTestId("buy-card").should("be.visible");
});

When("Client A opens the Buy Plant page for plant ID {int}", (id) => {
  s1VisitAsClient(`/client/plants/${id}/buy`, client("A"));
});

When("Client A opens My Purchases", () => {
  s1VisitAsClient("/client/purchases", client("A"));
  byTestId("purchases-table").should("be.visible");
  cy.get("#purchases-body").should("not.contain", "Loading");
});

When("the new Client opens My Purchases", () => {
  s1VisitAsClient("/client/purchases", client("new"));
  cy.get("#purchases-body").should("not.contain", "Loading");
});

When("a Guest opens the Buy Plant page for {string}", (baseName) => {
  cy.clearLocalStorage();
  cy.visit(`/client/plants/${plant(baseName).id}/buy`);
});

When("a Guest opens My Purchases", () => {
  cy.clearLocalStorage();
  cy.visit("/client/purchases");
});

When("the Guest logs in as Client A", () => {
  s1LoginOnClientPage(ACCOUNTS.A.username, ACCOUNTS.A.password);
});

// ---------- Actions on the Buy Plant page ----------

When("the Client enters quantity {string}", (quantity) => {
  byTestId("buy-quantity").clear().type(quantity);
});

When("the Client clicks Confirm Purchase", () => {
  byTestId("confirm-purchase").click();
});

When("the Client clicks Cancel", () => {
  byTestId("cancel-purchase").click();
});

// ---------- Checks on the Buy Plant page ----------

Then(
  "the Buy Plant page shows {string} with unit price {string} and available stock {string}",
  (baseName, unitPrice, stock) => {
    byTestId("buy-plant-name").should("have.text", plant(baseName).name);
    byTestId("buy-unit-price").should("have.text", unitPrice);
    byTestId("buy-available-stock").should("have.text", stock);
  },
);

Then("the Quantity field shows {string}", (value) => {
  byTestId("buy-quantity").should("have.value", value);
});

Then("the Total Price shows {string}", (total) => {
  byTestId("buy-total-price").should("have.text", total);
});

Then("the Confirm Purchase button is enabled", () => {
  byTestId("confirm-purchase").should("be.visible").and("be.enabled");
});

Then("the Confirm Purchase button is disabled", () => {
  byTestId("confirm-purchase").should("be.disabled");
});

Then("the Cancel button is shown", () => {
  byTestId("cancel-purchase").should("be.visible").and("contain.text", "Cancel");
});

Then("the Available Stock shows {string}", (stock) => {
  byTestId("buy-available-stock").should("have.text", stock);
});

Then("the out-of-stock message {string} is shown", (message) => {
  byTestId("out-of-stock-message").should("be.visible").and("contain.text", message);
});

Then("the quantity error {string} is shown", (message) => {
  byTestId("buy-quantity-error").should("be.visible").and("have.text", message);
});

Then("the page shows {string}", (message) => {
  byTestId("not-found-message").should("be.visible").and("have.text", message);
});

Then("the purchase form is not shown", () => {
  byTestId("buy-card").should("not.be.visible");
});

Then("the Plant Details page of {string} is shown", (baseName) => {
  cy.location("pathname").should("eq", `/client/plants/${plant(baseName).id}`);
  byTestId("plant-name").should("have.text", plant(baseName).name);
});

Then("the Buy Plant page for {string} is shown", (baseName) => {
  cy.location("pathname").should("eq", `/client/plants/${plant(baseName).id}/buy`);
  byTestId("buy-plant-name").should("have.text", plant(baseName).name);
});

// ---------- Guest redirects (SRS 3.4) ----------

Then(
  "the Guest is on the Client login page with the return page of the Buy Plant page for {string}",
  (baseName) => {
    cy.location("pathname").should("eq", "/client/login");
    cy.location("search").then((search) => {
      expect(new URLSearchParams(search).get("returnTo"), "returnTo").to.eq(
        `/client/plants/${plant(baseName).id}/buy`,
      );
    });
    byTestId("login-form").should("be.visible");
  },
);

Then("the Guest is on the Client login page with the return page {string}", (returnTo) => {
  cy.location("pathname").should("eq", "/client/login");
  cy.location("search").then((search) => {
    expect(new URLSearchParams(search).get("returnTo"), "returnTo").to.eq(returnTo);
  });
  byTestId("login-form").should("be.visible");
});

// ---------- Checks on My Purchases ----------

Then("the Client is on My Purchases with the message {string}", (message) => {
  cy.location("pathname").should("eq", "/client/purchases");
  byTestId("page-alert").should("contain.text", message);
});

Then("My Purchases is shown", () => {
  cy.location("pathname").should("eq", "/client/purchases");
  byTestId("purchases-table").should("be.visible");
  cy.get("#purchases-body").should("not.contain", "Loading");
});

Then("a row for {string} is shown", (baseName) => {
  purchaseRow(baseName).should("be.visible");
});

Then(
  "the row for {string} shows quantity {string}, unit price {string} and total {string}",
  (baseName, quantity, unitPrice, total) => {
    purchaseRow(baseName).within(() => {
      cy.get(".purchase-quantity").should("have.text", quantity);
      cy.get(".purchase-unit-price").should("have.text", unitPrice);
      cy.get(".purchase-total").should("have.text", total);
    });
  },
);

Then("the empty message {string} is shown with a {string} button", (message, button) => {
  byTestId("purchases-empty").should("be.visible").and("have.text", message);
  byTestId("browse-plants").should("be.visible").and("contain.text", button).and("have.attr", "href", "/client/plants");
});

Then("no purchase rows are shown", () => {
  cy.get("#purchases-body td.purchase-plant").should("not.exist");
});

Then("the purchases table has these columns:", (table) => {
  const expected = table.raw().map((row) => row[0].trim());
  cy.get('[data-testid="purchases-table"] thead th').then(($ths) => {
    const actual = [...$ths].map((th) => th.innerText.trim());
    expect(actual, "column headers").to.deep.eq(expected);
  });
});

Then("the purchase date of {string} is shown in Sri Lanka time", (baseName) => {
  // Expected text worked out from the UTC time in the API response: UTC + 5:30 (SRS 2.5, 4.9).
  const utc = new Date(s1.purchases[baseName].purchaseDate);
  const sriLanka = new Date(utc.getTime() + 330 * 60 * 1000);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (n) => String(n).padStart(2, "0");
  const expected =
    `${pad(sriLanka.getUTCDate())} ${months[sriLanka.getUTCMonth()]} ${sriLanka.getUTCFullYear()}, ` +
    `${pad(sriLanka.getUTCHours())}:${pad(sriLanka.getUTCMinutes())}`;
  purchaseRow(baseName).find(".purchase-date").should("have.text", expected);
});

Then("the purchase rows have no Edit, Cancel or Delete actions", () => {
  cy.get("#purchases-body tr").each(($row) => {
    expect($row.find("button"), "buttons in the row").to.have.length(0);
    expect($row.text(), "row text").not.to.match(/\b(Edit|Cancel|Delete)\b/);
  });
});

Then("the rows for {string}, {string} and {string} appear in that order", (first, second, third) => {
  cy.get("#purchases-body td.purchase-plant a.plant-link").then(($links) => {
    const names = [...$links].map((a) => a.innerText.trim());
    const at = (baseName) => names.indexOf(plant(baseName).name);
    [first, second, third].forEach((n) => expect(at(n), `${n} is on the page`).to.be.greaterThan(-1));
    expect(at(first), `${first} before ${second}`).to.be.lessThan(at(second));
    expect(at(second), `${second} before ${third}`).to.be.lessThan(at(third));
  });
});

When("the Client sorts My Purchases by {string}", (column) => {
  // Wait for the page's own request for the sorted list, so the rows checked next are the new ones.
  cy.intercept("GET", "/api/client/purchases*").as("sortedPurchases");
  cy.contains('[data-testid="purchases-table"] thead th', column).find("button.sort-link").click();
  cy.wait("@sortedPurchases");
});

Then("the page address contains {string}", (text) => {
  cy.location("search").should("contain", text);
});

Then("the {string} column shows an ascending arrow", (column) => {
  cy.contains('[data-testid="purchases-table"] thead th', column)
    .should("have.attr", "aria-sort", "ascending")
    .find(".bi-arrow-up")
    .should("exist");
});

Then("the purchase rows are in order of plant name, A to Z", () => {
  cy.get("#purchases-body td.purchase-plant a.plant-link").then(($links) => {
    const names = [...$links].map((a) => a.innerText.trim());
    const sorted = [...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
    expect(names, "plant names on the page").to.deep.eq(sorted);
  });
});
