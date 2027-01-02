import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx } from "../context";

// Section 2 (224158T): Client App - Plant Catalog and Plant Details (SRS 7.3, 7.4).

const byId = (id) => `[data-testid="${id}"]`;
const cards = `${byId("plant-grid")} .plant-card`;
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const linkTo = (name) => cy.contains(`${cards} a.plant-name`, new RegExp(`^${escape(name)}$`));
const cardOf = (name) => linkTo(name).parents(".plant-card");

// Badge colours of the SRS 7.3 Stock Display Rules, as the browser shows them.
const COLOURS = { red: "rgb(220, 53, 69)", orange: "rgb(253, 126, 20)", green: "rgb(25, 135, 84)" };

function searchCatalog(text) {
  cy.get(byId("catalog-search")).clear().type(text);
  cy.get(byId("catalog-search-button")).click();
  cy.location("search").should("include", "search=");
}

const badgeIs = (badge, label, colour) => {
  expect(COLOURS, "known badge colour").to.have.property(colour);
  badge.should("have.text", label).and("have.css", "background-color", COLOURS[colour]);
};

// ---------- catalog ----------

When("the Guest opens the Plant Catalog", () => {
  cy.visit("/client/plants");
  cy.get(byId("page-title")).should("have.text", "Plant Catalog");
  cy.get(byId("plant-grid")).should("not.contain.text", "Loading"); // the first list has arrived
});

When("the Guest searches the catalog for {string}", (text) => searchCatalog(text));

When("the Guest filters the catalog by category {string}", (category) => {
  cy.then(() => cy.get(byId("catalog-category-filter")).select(String(ctx.ids[category])));
  // Wait for the filtered list, otherwise the next step could still use the old one.
  cy.get(`${cards} .plant-category`).should(($categories) => {
    [...$categories].forEach((c) => expect(c.textContent.trim().split(" > "), "category").to.include(category));
  });
});

When("the Guest goes to page {int} of the catalog", (page) => {
  cy.get(byId("pagination")).contains("button", new RegExp(`^${page}$`)).click();
  cy.get(`${byId("pagination")} .page-item.active`).should("have.text", String(page));
});

Then("the catalog shows {int} plant(s)", (count) => {
  cy.get(cards).should("have.length", count);
});

Then("{string} shows the {word} badge {string} and the Buy button is {word}", (name, colour, label, state) => {
  searchCatalog(name);
  badgeIs(cardOf(name).find(".stock-badge"), label, colour);
  cardOf(name).find(".btn-buy").should(state === "enabled" ? "be.enabled" : "be.disabled");
});

Then("every plant in the catalog belongs to {string}", (main) => {
  cy.get(`${cards} .plant-category`).should(($categories) => {
    expect($categories.length, "plants shown").to.be.greaterThan(0);
    [...$categories].forEach((c) => expect(c.textContent.trim()).to.match(new RegExp(`^${escape(main)} > `)));
  });
});

Then("the catalog lists {string} from {string}", (name, categoryPath) => {
  searchCatalog(name);
  cardOf(name).find(".plant-category").should("have.text", categoryPath);
});

Then("the catalog is empty and {string} is displayed", (text) => {
  cy.get(byId("catalog-empty")).should("be.visible").and("have.text", text);
  cy.get(cards).should("not.exist");
});

// ---------- Buy as a Guest ----------

When("the Guest clicks Buy on {string}", (name) => {
  cardOf(name).find(".btn-buy").click();
});

Then("the Guest is sent to the Client login page", () => {
  cy.location("pathname").should("eq", "/client/login");
  cy.get(byId("header-login")).should("be.visible"); // the page is ready to handle the form
});

When("the Guest logs in as {string} with password {string}", (username, password) => {
  cy.get(byId("login-username")).clear().type(username);
  cy.get(byId("login-password")).clear().type(password, { log: false });
  cy.get(byId("login-submit")).click();
});

Then("the Client is on the Buy Plant page of {string}", (name) => {
  cy.then(() => cy.location("pathname").should("eq", `/client/plants/${ctx.ids[name]}/buy`));
  cy.get(byId("buy-plant-name")).should("be.visible").and("have.text", name);
});

// ---------- plant details ----------

When("the Guest clicks the plant name {string}", (name) => {
  linkTo(name).click();
});

Then("the Plant Details page of {string} opens", (name) => {
  cy.then(() => cy.location("pathname").should("eq", `/client/plants/${ctx.ids[name]}`));
  cy.get(byId("plant-name")).should("be.visible").and("have.text", name);
});

Then("the details show category {string} and price {string}", (category, price) => {
  cy.get(byId("plant-category")).should("have.text", category);
  cy.get(byId("plant-price")).should("have.text", price);
});

Then("the details show the {word} badge {string} and an enabled Buy button", (colour, label) => {
  badgeIs(cy.get(byId("stock-badge")), label, colour);
  cy.get(byId("buy-button")).should("be.visible").and("be.enabled");
});

When("the Guest clicks Back to Catalog", () => {
  cy.get(byId("back-to-catalog")).should("contain.text", "Back to Catalog").click();
});

Then("the Guest is on the Plant Catalog", () => {
  cy.location("pathname").should("eq", "/client/plants");
  cy.get(byId("page-title")).should("have.text", "Plant Catalog");
});

When("the Guest opens the details page of plant ID {int}", (id) => {
  cy.visit(`/client/plants/${id}`);
});

Then("the page shows {string} and no plant details", (message) => {
  cy.get(byId("not-found-message")).should("be.visible").and("have.text", message);
  cy.get(byId("plant-details")).should("not.be.visible");
});
