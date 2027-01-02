import { After, Given } from "@badeball/cypress-cucumber-preprocessor";
import { ctx } from "../context";

// Section 2 (224158T): test data for the plant test cases.

// ---------- cleanup ----------

After({ tags: "@paging" }, () => {
  cy.getAdminToken();
  cy.deleteCategoriesNamed("QA Paging");
});

// Plants that a test case adds are removed again, so the list goes back to what it was.
After({ tags: "@PLT-UI-06" }, () => removePlants("Zebra Haworthia"));
After({ tags: "@PLT-UI-08" }, () => removePlants("Golden Barrel"));
After({ tags: "@PLT-API-02" }, () => removePlants("Pencil Cactus"));

function removePlants(...names) {
  cy.getAdminToken();
  names.forEach((name) => cy.removePlant(name));
}

// The sale created for PLT-API-13 is removed again, otherwise "Jade Plant" and its category stay locked.
After({ tags: "@PLT-API-13" }, () => {
  cy.then(() => {
    if (ctx.ids["test sale"]) {
      cy.api("DELETE", `/api/admin/sales/${ctx.ids["test sale"]}`, undefined, ctx.adminToken).its("status").should("eq", 200);
    }
  });
});

// ---------- preconditions ----------

Given("the plant {string} exists in {string} with price {float} and quantity {int}", (name, sub, price, quantity) => {
  cy.ensurePlant(name, sub, price, quantity);
});

Given("no plant named {string} exists", (name) => {
  cy.removePlant(name);
});

Given("no plant with ID {int} exists", (id) => {
  cy.then(() => cy.api("GET", `/api/admin/plants/${id}`, undefined, ctx.adminToken)).its("status").should("eq", 404);
});

Given("exactly {int} plants exist in the sub-category {string} of {string}", (count, sub, main) => {
  cy.createPagingPlants(count, sub, main);
});

Given("the plant {string} has a sale", (name) => {
  cy.then(() => cy.api("POST", "/api/admin/sales", { plantId: ctx.ids[name], quantity: 1 }, ctx.adminToken)).then((res) => {
    expect(res.status, `sell 1 ${name}`).to.eq(201);
    ctx.ids["test sale"] = res.body.data.id;
  });
});

Given("the plant {string} has no sales", (name) => {
  cy.then(() => cy.api("GET", "/api/admin/sales?size=100", undefined, ctx.adminToken)).then((res) => {
    const sales = res.body.data.content.filter((s) => s.plantId === ctx.ids[name]);
    expect(sales, `sales of ${name}`).to.have.length(0);
  });
});
