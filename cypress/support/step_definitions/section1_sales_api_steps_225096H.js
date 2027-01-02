// Section 1 (225096H) - Steps for the Sales API feature (TC_S1_API_001 to TC_S1_API_015), and the sales test
// data and checks that the UI feature uses too.
import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { s1, keep, lastResponse, plant, client } from "../section1/context_224164H";
import { s1Api } from "../section1/helpers_224164H";
import { salesOf, onlySaleOf, createPlantsForSale, sortedByName } from "../section1/sales_helpers_225096H";

const sell = (body, token) => s1Api("POST", "/api/admin/sales", { token, body }).then(keep);
const listSales = (query = "") => s1Api("GET", `/api/admin/sales${query}`, { token: s1.adminToken }).then(keep);
const listed = () => lastResponse().body.data.content;

// ---------- Test data ----------

Given("these plants for sale exist:", (table) => {
  createPlantsForSale(table.hashes());
});

Given("plant ID {int} is not in use", (id) => {
  s1Api("GET", `/api/admin/plants/${id}`, { token: s1.adminToken }).its("status").should("eq", 404);
});

/**
 * Some databases (for example the MariaDB in XAMPP) store the sold date without fractions of a second. Two sales
 * in the same second then have no "newest first" order, so the tests that check that order leave a gap.
 */
Given("more than a second passes", () => {
  cy.wait(1100);
});

// ---------- Requests ----------

When("the Admin sends a sale of {int} of {string}", (quantity, baseName) => {
  sell({ plantId: plant(baseName).id, quantity }, s1.adminToken);
});

When("the Admin sends a sale of {int} of plant ID {int}", (quantity, plantId) => {
  sell({ plantId, quantity }, s1.adminToken);
});

When("Client A's token is used to send an Admin sale of {int} of {string}", (quantity, baseName) => {
  sell({ plantId: plant(baseName).id, quantity }, client("A").token);
});

When("the Admin requests the in-stock plants", () => {
  s1Api("GET", "/api/admin/plants/in-stock", { token: s1.adminToken }).then(keep);
});

When("the Admin requests the sales list", () => {
  listSales();
});

When("the Admin requests the sales list with {string}", (query) => {
  listSales(`?${query}`);
});

/** Lists the sales of one plant on one UTC day: the day of the sale, or a number of days after it. */
function listSalesOnUtcDay(baseName, daysAfterSale) {
  onlySaleOf(baseName).then((sale) => {
    const day = new Date(sale.soldDate);
    day.setUTCDate(day.getUTCDate() + daysAfterSale);
    const date = day.toISOString().slice(0, 10);
    listSales(`?search=${encodeURIComponent(plant(baseName).name)}&soldFrom=${date}&soldTo=${date}`);
  });
}

When("the Admin requests the sales of {string} sold from and to the UTC date of the sale", (baseName) => {
  listSalesOnUtcDay(baseName, 0);
});

When("the Admin requests the sales of {string} sold from and to the day after the UTC date of the sale", (baseName) => {
  listSalesOnUtcDay(baseName, 1);
});

When("the Admin sends a request to delete the sale of {string}", (baseName) => {
  onlySaleOf(baseName).then((sale) => {
    s1Api("DELETE", `/api/admin/sales/${sale.id}`, { token: s1.adminToken }).then(keep);
  });
});

When("the Admin sends a request to delete sale ID {int}", (id) => {
  s1Api("DELETE", `/api/admin/sales/${id}`, { token: s1.adminToken }).then(keep);
});

// ---------- Checks on the last response ----------

Then("the response is marked as failed", () => {
  expect(lastResponse().body.success, "success").to.eq(false);
});

Then(
  "the sale data shows {int} of {string} at unit price {float} with total {float} sold by Admin",
  (quantity, baseName, unitPrice, total) => {
    const { success, data } = lastResponse().body;
    expect(success, "success").to.eq(true);
    expect(data.id, "id").to.be.a("number");
    expect(data.plantName, "plantName").to.eq(plant(baseName).name);
    expect(data.quantity, "quantity").to.eq(quantity);
    expect(Number(data.unitPrice), "unitPrice").to.eq(unitPrice);
    expect(Number(data.totalPrice), "totalPrice").to.eq(total);
    expect(data.soldDate, "soldDate in UTC (SRS 4.9)").to.match(/Z$/);
    expect(data.customer, "customer").to.eq("Admin");
    expect(data.customerType, "customerType").to.eq("ADMIN");
  },
);

Then("the in-stock plants include these labels in this order:", (table) => {
  const expected = table.raw().map(([baseName, stock]) => `${plant(baseName).name} ${stock}`);
  const ownIds = Object.values(s1.plants).map((p) => p.id);
  const labels = lastResponse().body.data.filter((p) => ownIds.includes(p.id)).map((p) => p.label);
  expect(labels, "labels of this scenario's plants").to.deep.eq(expected);
});

Then("the in-stock plants do not include {string}", (baseName) => {
  const ids = lastResponse().body.data.map((p) => p.id);
  expect(ids, `in-stock plants include ${plant(baseName).name}`).not.to.include(plant(baseName).id);
});

Then("all in-stock plants have stock and are sorted by name", () => {
  const plants = lastResponse().body.data;
  expect(plants.filter((p) => p.quantity < 1), "plants without stock").to.deep.eq([]);
  const names = plants.map((p) => p.name);
  expect(names, "order of the names").to.deep.eq(sortedByName(names));
});

/** Checks one row of the sales list. */
function checkSale(sale, baseName, quantity, total, customer, customerType) {
  expect(sale.plantName, "plantName").to.eq(plant(baseName).name);
  expect(sale.quantity, "quantity").to.eq(quantity);
  expect(Number(sale.totalPrice), "totalPrice").to.eq(total);
  expect(sale.customer, "customer").to.eq(customer);
  expect(sale.customerType, "customerType").to.eq(customerType);
}

Then("the newest sale is {int} of {string} with total {float} bought by Client A", (quantity, baseName, total) => {
  checkSale(listed()[0], baseName, quantity, total, client("A").user.username, "CLIENT");
});

Then("the second newest sale is {int} of {string} with total {float} sold by Admin", (quantity, baseName, total) => {
  checkSale(listed()[1], baseName, quantity, total, "Admin", "ADMIN");
});

Then("every sold date in the sales list is in UTC", () => {
  listed().forEach((sale) => expect(sale.soldDate, `soldDate of sale ${sale.id}`).to.match(/Z$/));
});

Then("the sales list includes {string} but not {string}", (shown, notShown) => {
  const plantIds = listed().map((sale) => sale.plantId);
  expect(plantIds, `sales include ${plant(shown).name}`).to.include(plant(shown).id);
  expect(plantIds, `sales include ${plant(notShown).name}`).not.to.include(plant(notShown).id);
});

Then("every sale in the list has customer type {string}", (customerType) => {
  const others = listed().filter((sale) => sale.customerType !== customerType);
  expect(others, `sales that are not ${customerType}`).to.deep.eq([]);
});

// ---------- Checks on the recorded sales ----------

Then("no sale of {string} is recorded", (baseName) => {
  salesOf(plant(baseName)).then((sales) => {
    expect(sales, `recorded sales of ${plant(baseName).name}`).to.have.length(0);
  });
});

Then("the recorded sale of {string} has unit price {float} and total {float}", (baseName, unitPrice, total) => {
  onlySaleOf(baseName).then((sale) => {
    expect(Number(sale.unitPrice), "unitPrice").to.eq(unitPrice);
    expect(Number(sale.totalPrice), "totalPrice").to.eq(total);
  });
});
