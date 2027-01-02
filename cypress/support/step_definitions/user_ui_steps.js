import { When, Then } from "@badeball/cypress-cucumber-preprocessor";

const usernameCells = '[data-testid="users-table"] tbody td.user-username';
const rowOf = (username) => cy.contains(usernameCells, new RegExp(`^${username}$`)).parent("tr");

// ---------- navigation ----------

When("the Admin opens the Users page", () => {
  cy.visitAsAdmin("/admin/users");
  cy.get('[data-testid="page-title"]').should("have.text", "Users");
  cy.get(usernameCells).should("have.length.greaterThan", 0);
});

// ---------- sorting ----------

When("the Admin clicks the Username column header", () => {
  cy.get('[data-testid="users-table"] th[data-sort="username"] .sort-link').click();
});

Then("the Username header shows the {word} sort arrow", (direction) => {
  const th = cy.get('[data-testid="users-table"] th[data-sort="username"]');
  th.should("have.attr", "aria-sort", direction);
  cy.get('[data-testid="users-table"] th[data-sort="username"] .sort-icon')
    .should("be.visible")
    .and("have.class", direction === "ascending" ? "bi-arrow-up" : "bi-arrow-down");
});

/** The given users appear in this order (other users may be listed between them). */
Then("the users are listed in the order {string}, {string}, {string}", (a, b, c) => {
  cy.get(usernameCells).should(($cells) => {
    const names = [...$cells].map((td) => td.textContent.trim());
    const positions = [a, b, c].map((u) => names.indexOf(u));
    positions.forEach((p, i) => expect(p, `${[a, b, c][i]} is listed`).to.be.greaterThan(-1));
    expect(positions[0], `${a} before ${b}`).to.be.lessThan(positions[1]);
    expect(positions[1], `${b} before ${c}`).to.be.lessThan(positions[2]);
  });
});

Then("the admin account is not listed", () => {
  cy.get(usernameCells).should(($cells) => {
    const names = [...$cells].map((td) => td.textContent.trim().toLowerCase());
    expect(names).not.to.include("admin");
  });
});

// ---------- deactivate ----------

When("the Admin clicks Deactivate on the {string} row", (username) => {
  rowOf(username).find(".btn-deactivate").should("contain.text", "Deactivate").click();
});

Then("a dialog titled {string} shows {string}", (title, message) => {
  cy.get('[data-testid="confirm-dialog"]').should("be.visible");
  cy.get("#confirm-title").should("have.text", title);
  cy.get('[data-testid="confirm-message"]').should("have.text", message);
});

Then("the dialog has {string} and {string} buttons", (cancel, ok) => {
  cy.get('[data-testid="confirm-cancel"]').should("be.visible").and("have.text", cancel);
  cy.get('[data-testid="confirm-ok"]').should("be.visible").and("have.text", ok);
});

When("the Admin clicks {string} in the dialog", (label) => {
  // Bootstrap ignores clicks while the dialog is still opening, so wait until the animation has finished.
  cy.window().then((win) =>
    cy.get('[data-testid="confirm-dialog"]').should(($dialog) => {
      expect(win.bootstrap.Modal.getInstance($dialog[0])._isTransitioning, "dialog finished opening").to.eq(false);
    })
  );
  const button = label === "Cancel" ? "confirm-cancel" : "confirm-ok";
  cy.get(`[data-testid="${button}"]`).should("have.text", label).click();
  cy.get('[data-testid="confirm-dialog"]').should("not.be.visible");
});

Then("the status of {string} is {string} shown in grey", (username, status) => {
  rowOf(username)
    .find(".user-status .badge")
    .should("have.text", status)
    .and("have.class", "text-bg-secondary")
    .and("have.css", "background-color", "rgb(108, 117, 125)"); // Bootstrap secondary (grey)
});

Then("the action for {string} is {string}", (username, action) => {
  rowOf(username).find("td:last-child button").should("contain.text", action);
});
