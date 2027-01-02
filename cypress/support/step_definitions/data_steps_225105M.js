// Test data and API steps added for the test cases of 225105M (they reuse the helpers in commands.js).
import { After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx, resolve } from "../context";

// ctx is read inside cy.then(), i.e. when the step actually runs (after the earlier steps finished).
const admin = (method, url, body) => cy.api(method, url, body, ctx.adminToken);

const plantsIn = (categoryId) =>
  admin("GET", `/api/admin/plants?categoryId=${categoryId}&size=100`).then((res) => res.body.data.content);

const plantsNamed = (name) =>
  admin("GET", `/api/admin/plants?search=${encodeURIComponent(name)}&size=100`).then((res) =>
    res.body.data.content.filter((p) => p.name.toLowerCase() === name.toLowerCase())
  );

const deletePlant = (plant) =>
  admin("DELETE", `/api/admin/plants/${plant.id}`).its("status").should("eq", 200);

// TC_S3_UI_023: Cancel in the Deactivate dialog still deactivates "user" (BUG-01); switch it back on for the other tests.
After({ tags: "@TC_S3_UI_023" }, () => {
  cy.getAdminToken();
  cy.ensureActiveClient("user");
});

// ---------- categories and plants ----------

Given("no sub-category {string} exists under {string}", (name, parent) => {
  cy.ensureMainCategory(parent);
  cy.then(() => cy.findCategories(name)).then((cats) => {
    cats
      .filter((c) => c.parentId === ctx.ids[parent])
      .forEach((c) => {
        plantsIn(c.id).then((plants) => plants.forEach(deletePlant));
        admin("DELETE", `/api/admin/categories/${c.id}`).its("status").should("eq", 200);
      });
  });
});

/** Leaves exactly these two plants in the sub-category (same-named plants elsewhere are removed first). */
Given("the sub-category {string} has exactly 2 plants {string} and {string}", (sub, first, second) => {
  cy.then(() => plantsIn(ctx.ids[sub])).then((plants) => plants.forEach(deletePlant));
  [first, second].forEach((name) => {
    cy.then(() => plantsNamed(name)).then((plants) => plants.forEach(deletePlant));
    cy.then(() =>
      admin("POST", "/api/admin/plants", { name, categoryId: ctx.ids[sub], price: 12.5, quantity: 10 }).then((res) => {
        expect(res.status, `create plant ${name}`).to.eq(201);
        ctx.ids[name] = res.body.data.id;
      })
    );
  });
});

/** Creates the plant, or updates it, so it is in the sub-category with exactly this quantity. */
Given("the plant {string} in {string} has quantity {int}", (name, sub, quantity) => {
  cy.then(() => plantsNamed(name)).then((plants) => {
    const body = { name, categoryId: ctx.ids[sub], price: 12.5, quantity };
    if (plants.length) {
      return admin("PUT", `/api/admin/plants/${plants[0].id}`, body).then((res) => {
        expect(res.status, `update plant ${name}`).to.eq(200);
        ctx.ids[name] = plants[0].id;
      });
    }
    return admin("POST", "/api/admin/plants", body).then((res) => {
      expect(res.status, `create plant ${name}`).to.eq(201);
      ctx.ids[name] = res.body.data.id;
    });
  });
});

Given("at least one Admin sale of {string} exists", (plant) => {
  cy.then(() => admin("GET", `/api/admin/sales?search=${encodeURIComponent(plant)}&size=100`)).then((res) => {
    expect(res.status, "list sales").to.eq(200);
    if (res.body.data.content.some((s) => s.plantName === plant)) return;
    admin("POST", "/api/admin/sales", { plantId: ctx.ids[plant], quantity: 1 }).its("status").should("eq", 201);
  });
});

// ---------- users ----------

Given("the username {string} is not registered", (username) => {
  cy.deleteUsers([username]);
});

Given("the client {string} exists and is Inactive", (username) => {
  cy.then(() => cy.ensureActiveClient(username));
  cy.then(() => admin("PATCH", `/api/admin/users/${ctx.ids[username]}/deactivate`)).its("status").should("eq", 200);
});

/** Registers the account again with this password, so the test knows its password. */
Given("the client {string} with password {string} is registered and Active", (username, password) => {
  cy.deleteUsers([username]);
  const name = username.replace(/_/g, "");
  cy.api("POST", "/api/client/public/auth/register", {
    fullName: `Test ${name}`,
    email: `${name}@example.com`,
    username,
    password,
    confirmPassword: password,
  }).then((res) => {
    expect(res.status, `register ${username}`).to.eq(201);
    expect(res.body.data.status, `status of ${username}`).to.eq("ACTIVE");
    ctx.ids[username] = res.body.data.id;
  });
});

/** The Admin's own account id ({admin}), read from the token response (data.user.id). */
Given("the id of the Admin account is taken from the token response", () => {
  cy.api("POST", "/api/admin/auth/login", { username: "admin", password: "Admin@123" }).then((res) => {
    expect(res.status, "admin token request").to.eq(200);
    ctx.ids.admin = res.body.data.user.id;
  });
});

// ---------- requests ----------

When("a Guest sends {string} to {string}", (method, path) => {
  cy.then(() => cy.api(method, resolve(path)).then((res) => (ctx.response = res)));
});

When("the Client gets a new token for {string} with password {string}", (username, password) => {
  cy.getClientToken(username, password);
});

When("the Client sends {string} to {string} with the new token", (method, path) => {
  cy.then(() => cy.api(method, resolve(path), undefined, ctx.clientToken).then((res) => (ctx.response = res)));
});

// ---------- follow-up checks through the API ----------

Then("the category {string} is listed under both {string} and {string}", (name, first, second) => {
  cy.then(() => cy.findCategories(name)).then((cats) => {
    expect(cats.map((c) => c.parentName), `parents of ${name}`).to.include.members([first, second]);
  });
});

const category = (name) =>
  cy.then(() => admin("GET", `/api/admin/categories/${ctx.ids[name]}`)).then((res) => {
    expect(res.status, `GET category ${name}`).to.eq(200);
    return res.body.data;
  });

Then("the category {string} is still a main category", (name) => {
  category(name).then((c) => expect(c.parentId, `parentId of ${name}`).to.be.oneOf([null, undefined]));
});

Then("the category {string} is still under {string}", (name, parent) => {
  category(name).then((c) => expect(c.parentName, `parent of ${name}`).to.eq(parent));
});
