// Section 1 (224164H) - Steps for the API features (TC_S1_API_016 to TC_S1_API_030). Requests use cy.request, so
// status codes such as 400, 404 and 409 can be checked instead of stopping the test.
import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { s1, keep, lastResponse, plant, client } from "../section1/context_224164H";
import { s1Api } from "../section1/helpers_224164H";

// ---------- Requests ----------

When("Client A requests the Buy Plant data for {string}", (baseName) => {
  s1Api("GET", `/api/client/plants/${plant(baseName).id}/buy-info`, { token: client("A").token }).then(keep);
});

When("Client A requests the Buy Plant data for plant ID {int}", (id) => {
  s1Api("GET", `/api/client/plants/${id}/buy-info`, { token: client("A").token }).then(keep);
});

When("Client A buys {int} of {string}", (quantity, baseName) => {
  s1Api("POST", "/api/client/purchases", {
    token: client("A").token,
    body: { plantId: plant(baseName).id, quantity },
  }).then(keep);
});

When("Client A sends a purchase of {string} with quantity {float}", (baseName, quantity) => {
  s1Api("POST", "/api/client/purchases", {
    token: client("A").token,
    body: { plantId: plant(baseName).id, quantity },
  }).then(keep);
});

When("Client A sends a purchase of {string} without a quantity", (baseName) => {
  s1Api("POST", "/api/client/purchases", {
    token: client("A").token,
    body: { plantId: plant(baseName).id },
  }).then(keep);
});

When("the Admin token is used to buy {int} of {string}", (quantity, baseName) => {
  s1Api("POST", "/api/client/purchases", {
    token: s1.adminToken,
    body: { plantId: plant(baseName).id, quantity },
  }).then(keep);
});

When("My Purchases is requested without a token", () => {
  s1Api("GET", "/api/client/purchases").then(keep);
});

When("Client {word} requests My Purchases", (key) => {
  s1Api("GET", "/api/client/purchases?size=100", { token: client(key).token }).then(keep);
});

When("Client A requests My Purchases sorted by {string} {string}", (sortBy, sortDir) => {
  s1Api("GET", `/api/client/purchases?size=100&sortBy=${sortBy}&sortDir=${sortDir}`, {
    token: client("A").token,
  }).then(keep);
});

When("the Admin deletes Client A's purchase of {string}", (baseName) => {
  const purchase = s1.purchases[baseName];
  expect(purchase, `a purchase of ${baseName} made in this scenario`).to.exist;
  s1Api("DELETE", `/api/admin/sales/${purchase.id}`, { token: s1.adminToken }).then(keep);
});

// ---------- Checks on the last response ----------

Then("the response error for {string} is {string}", (field, message) => {
  expect(lastResponse().body.errors, "errors").to.exist;
  expect(lastResponse().body.errors[field], `errors.${field}`).to.eq(message);
});

Then("the response has no purchase data", () => {
  expect(lastResponse().body.success, "success").to.eq(false);
  expect(lastResponse().body.data, "data").to.be.undefined;
});

Then(
  "the Buy Plant data shows {string} with unit price {float} and available stock {int}",
  (baseName, unitPrice, stock) => {
    const data = lastResponse().body.data;
    expect(data.plantId, "plantId").to.eq(plant(baseName).id);
    expect(data.plantName, "plantName").to.eq(plant(baseName).name);
    expect(Number(data.unitPrice), "unitPrice").to.eq(unitPrice);
    expect(data.availableStock, "availableStock").to.eq(stock);
  },
);

Then("the Buy Plant data says the plant is in stock", () => {
  expect(lastResponse().body.data.outOfStock, "outOfStock").to.eq(false);
});

Then("the Buy Plant data says the plant is out of stock", () => {
  expect(lastResponse().body.data.availableStock, "availableStock").to.eq(0);
  expect(lastResponse().body.data.outOfStock, "outOfStock").to.eq(true);
});

Then(
  "the purchase data shows {int} of {string} at unit price {float} with total {float}",
  (quantity, baseName, unitPrice, total) => {
    const data = lastResponse().body.data;
    expect(data.plantName, "plantName").to.eq(plant(baseName).name);
    expect(data.quantity, "quantity").to.eq(quantity);
    expect(Number(data.unitPrice), "unitPrice").to.eq(unitPrice);
    expect(Number(data.totalPrice), "totalPrice").to.eq(total);
    expect(data.purchaseDate, "purchaseDate in UTC (SRS 4.9)").to.match(/Z$/);
    s1.purchases[baseName] = data;
  },
);

Then("the Admin Sales list shows the purchase of {string} by Client A", (baseName) => {
  const p = plant(baseName);
  s1Api("GET", `/api/admin/sales?search=${encodeURIComponent(p.name)}&size=100`, {
    token: s1.adminToken,
  }).then((res) => {
    expect(res.status, "Admin sales list status").to.eq(200);
    const rows = res.body.data.content.filter((s) => s.plantId === p.id);
    expect(rows, `sales of ${p.name}`).to.have.length(1);
    expect(rows[0].customer, "customer").to.eq(client("A").user.username);
    expect(rows[0].customerType, "customerType").to.eq("CLIENT");
  });
});

Then("the list includes {string} and does not include {string}", (ownName, otherName) => {
  const ids = lastResponse().body.data.content.map((p) => p.plantId);
  expect(ids, `own purchase ${plant(ownName).name}`).to.include(plant(ownName).id);
  expect(ids, `other Client's purchase ${plant(otherName).name}`).not.to.include(plant(otherName).id);
});

Then("the purchases are in ascending order of total price", () => {
  const totals = lastResponse().body.data.content.map((p) => Number(p.totalPrice));
  const sorted = [...totals].sort((a, b) => a - b);
  expect(totals, "totalPrice order").to.deep.eq(sorted);
});

Then("{string} comes before {string} and {string} comes before {string}", (a, b, c, d) => {
  const ids = lastResponse().body.data.content.map((p) => p.plantId);
  const at = (name) => ids.indexOf(plant(name).id);
  [a, b, c, d].forEach((name) => expect(at(name), `${name} is in the list`).to.be.greaterThan(-1));
  expect(at(a), `${a} before ${b}`).to.be.lessThan(at(b));
  expect(at(c), `${c} before ${d}`).to.be.lessThan(at(d));
});
