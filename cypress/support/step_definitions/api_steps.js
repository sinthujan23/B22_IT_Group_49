import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx, resolve } from "../context";

// Tokens and ids are read inside cy.then(), i.e. when this step actually runs (after earlier steps finished).
const tokenFor = (who) => (who === "Client" ? ctx.clientToken : ctx.adminToken);
const send = (method, path, body, who) =>
  cy.then(() =>
    cy.api(method, resolve(path), body === undefined ? undefined : JSON.parse(resolve(body)), tokenFor(who)).then((res) => {
      ctx.response = res;
    })
  );

// ---------- requests ----------

When("the Admin sends {string} to {string}", (method, path) => send(method, path, undefined, "Admin"));
When("the Admin sends {string} to {string} with body:", (method, path, body) => send(method, path, body, "Admin"));
When("the Client sends {string} to {string} with body:", (method, path, body) => send(method, path, body, "Client"));

// ---------- response checks ----------

Then("the response status is {int}", (status) => {
  expect(ctx.response.status, "HTTP status").to.eq(status);
});

Then("the response message is {string}", (message) => {
  expect(ctx.response.body.message, "message").to.eq(message);
});

/** Whole body must be exactly the expected JSON. */
Then("the response body is:", (json) => {
  expect(ctx.response.body).to.deep.eq(JSON.parse(resolve(json)));
});

/** Every field given must match; other fields in data are ignored. */
Then("the response data matches:", (json) => {
  const expected = JSON.parse(resolve(json));
  Object.entries(expected).forEach(([k, v]) => expect(ctx.response.body.data[k], `data.${k}`).to.deep.eq(v));
});

Then("the response data has a numeric {string}", (field) => {
  expect(ctx.response.body.data[field], `data.${field}`).to.be.a("number");
});

// ---------- follow-up checks through the API ----------

const listed = (name) =>
  cy.then(() => cy
    .api("GET", `/api/admin/categories?search=${encodeURIComponent(name)}&size=100`, undefined, ctx.adminToken)
    .then((res) => res.body.data.content.some((c) => c.name.toLowerCase() === name.toLowerCase())));

Then("the category {string} is listed when searching categories", (name) => {
  listed(name).should("eq", true);
});

Then("the category {string} is not listed when searching categories", (name) => {
  listed(name).should("eq", false);
});
