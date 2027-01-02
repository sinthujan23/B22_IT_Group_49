import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx, resolve } from "../context";

// Section 2 (224158T): API steps that are not already in api_steps.js or data_steps_225105M.js.

/**
 * Sends the body exactly as written. The normal step parses the JSON first, which would turn
 * 10.500 into 10.5 before it reaches the API.
 */
When("the Admin sends {string} to {string} with this exact JSON:", (method, path, json) => {
  cy.then(() =>
    cy.request({
      method,
      url: resolve(path),
      body: resolve(json),
      failOnStatusCode: false,
      headers: { Authorization: `Bearer ${ctx.adminToken}`, "Content-Type": "application/json" },
    })
  ).then((res) => {
    ctx.response = res;
  });
});

// ---------- response checks ----------

Then("the validation error for {string} is {string}", (field, message) => {
  expect(ctx.response.body.success, "success").to.eq(false);
  expect(ctx.response.body.errors, "errors").to.have.property(field, message);
});

Then("the response message starts with {string} and lists {string}", (start, values) => {
  const { message } = ctx.response.body;
  expect(message.startsWith(start), `"${message}" starts with "${start}"`).to.eq(true);
  values.split(",").forEach((value) => expect(message, "allowed values").to.include(value.trim()));
});

/** The API may leave the field out or send it as null; both hide the value. */
Then("the response data does not reveal {string}", (field) => {
  expect(ctx.response.body.data[field], `data.${field}`).to.be.oneOf([undefined, null]);
});

Then("only the plant {string} is returned", (name) => {
  expect(ctx.response.body.data.content.map((p) => p.name), "returned plants").to.deep.eq([name]);
});

Then("at most {int} plants are returned, highest price first", (max) => {
  const prices = ctx.response.body.data.content.map((p) => Number(p.price));
  expect(prices.length, "number of plants").to.be.within(1, max);
  expect(prices, "prices").to.deep.eq([...prices].sort((a, b) => b - a));
  cy.allPlants().then((plants) => {
    expect(prices[0], "first price is the highest of all plants").to.eq(Math.max(...plants.map((p) => Number(p.price))));
  });
});

// ---------- follow-up checks ----------

Then("the plant {string} is not saved", (name) => {
  cy.findPlant(name).should("eq", null);
});

Then("the plant {string} is still saved", (name) => {
  cy.findPlant(name).should("not.eq", null).its("name").should("eq", name);
});
