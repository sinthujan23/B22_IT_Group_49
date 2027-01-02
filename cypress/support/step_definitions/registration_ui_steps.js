import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

const RED = "rgb(220, 53, 69)"; // validation messages are shown in red (SRS 7.2)

// Registration form fields (label in the feature file -> data-testid on the page).
const FIELDS = {
  "Full Name": "register-full-name",
  Email: "register-email",
  Username: "register-username",
  Password: "register-password",
  "Confirm Password": "register-confirm-password",
};
const field = (label) => {
  expect(FIELDS, "known registration field").to.have.property(label);
  return cy.get(`[data-testid="${FIELDS[label]}"]`);
};

// ---------- Guest ----------

Given("the visitor is a Guest", () => {
  cy.clearAllLocalStorage();
});

When("the Guest opens the Registration page", () => {
  // Counts the registration requests the page sends, to check that invalid data is not submitted.
  cy.intercept("POST", "/api/client/public/auth/register").as("register");
  cy.visit("/client/register");
  cy.get('[data-testid="register-form"]').should("be.visible");
});

When("the Guest fills in the registration form:", (table) => {
  Object.entries(table.rowsHash()).forEach(([label, value]) => {
    field(label).clear().type(value, { delay: 0 });
  });
});

When("the Guest clicks Register", () => {
  cy.get('[data-testid="register-submit"]').click();
});

Then("the registration is not submitted", () => {
  cy.location("pathname").should("eq", "/client/register");
  cy.get("@register.all").should("have.length", 0);
});

Then("the error {string} is shown in red below the {string} field", (message, label) => {
  cy.get(`[data-testid="${FIELDS[label]}-error"]`)
    .should("be.visible")
    .and("have.text", message)
    .and("have.css", "color", RED);
});

Then("both password fields mask the input", () => {
  field("Password").should("have.attr", "type", "password");
  field("Confirm Password").should("have.attr", "type", "password");
});

// ---------- after a successful registration ----------

Then("the Guest is redirected to the Client login page", () => {
  cy.wait("@register").its("response.statusCode").should("eq", 201);
  cy.location("pathname").should("eq", "/client/login");
});

Then("the message {string} is shown at the top of the login card", (message) => {
  cy.get('[data-testid="login-alert"] .alert').should("be.visible").and("contain.text", message);
});

Then("the Guest is not logged in and the header shows Login and Register", () => {
  cy.get('[data-testid="header-login"]').should("be.visible");
  cy.get('[data-testid="header-register"]').should("be.visible");
  cy.get('[data-testid="header-logout"]').should("not.exist");
  cy.window().then((win) => expect(win.localStorage.getItem("qa.client.session"), "client session").to.eq(null));
});

// ---------- logged-in Client ----------

When("the Client opens {string} directly", (path) => {
  cy.then(() => cy.visitAsClient(path));
});

Then("the Client is redirected to the Plant Catalog", () => {
  cy.location("pathname").should("eq", "/client/plants");
});

Then("the registration form is not displayed", () => {
  cy.get('[data-testid="register-form"]').should("not.exist");
});
