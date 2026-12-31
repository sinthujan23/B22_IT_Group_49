import { ctx } from "./context";

const ADMIN = { username: "admin", password: "Admin@123" }; // default Admin account (SRS / Deployment Guide)

/** Sends an API request and never fails on 4xx/5xx, so the test can check the status itself. */
Cypress.Commands.add("api", (method, url, body, token) => {
  return cy.request({
    method,
    url,
    body,
    failOnStatusCode: false,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
});

/** Precondition only: gets an Admin token through the API (login itself is not tested). */
Cypress.Commands.add("getAdminToken", () => {
  return cy.api("POST", "/api/admin/auth/login", ADMIN).then((res) => {
    expect(res.status, "admin token request").to.eq(200);
    const d = res.body.data;
    ctx.adminToken = d.token;
    ctx.adminSession = { token: d.token, expiresAt: d.expiresAt, username: d.user.username, fullName: d.user.fullName };
  });
});

/** Precondition only: gets a Client token through the API. */
Cypress.Commands.add("getClientToken", (username, password) => {
  return cy.api("POST", "/api/client/public/auth/login", { username, password }).then((res) => {
    expect(res.status, "client token request").to.eq(200);
    const d = res.body.data;
    ctx.clientToken = d.token;
    ctx.clientSession = { token: d.token, expiresAt: d.expiresAt, username: d.user.username, fullName: d.user.fullName };
  });
});

/** Opens a Client App page with the Client already logged in (session put in localStorage before the page loads). */
Cypress.Commands.add("visitAsClient", (path) => {
  return cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem("qa.client.session", JSON.stringify(ctx.clientSession));
    },
  });
});

/** Opens an Admin App page with the Admin already logged in (session put in localStorage before the page loads). */
Cypress.Commands.add("visitAsAdmin", (path) => {
  return cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem("qa.admin.session", JSON.stringify(ctx.adminSession));
    },
  });
});

// ---------- category / plant test data helpers (Admin API) ----------

const admin = (method, url, body) => cy.api(method, url, body, ctx.adminToken);

/** All categories whose name equals `name` (case-insensitive). */
Cypress.Commands.add("findCategories", (name) => {
  return admin("GET", `/api/admin/categories?search=${encodeURIComponent(name)}&size=100`).then((res) =>
    res.body.data.content.filter((c) => c.name.toLowerCase() === name.toLowerCase())
  );
});

/** Deletes a category together with its sub-categories and their plants. */
function deleteCategoryTree(cat) {
  admin("GET", `/api/admin/categories?parentId=${cat.id}&size=100`).then((res) => {
    res.body.data.content.filter((c) => c.parentId === cat.id).forEach((sub) => deleteCategoryTree(sub));
  });
  admin("GET", `/api/admin/plants?categoryId=${cat.id}&size=100`).then((res) => {
    res.body.data.content.forEach((p) => admin("DELETE", `/api/admin/plants/${p.id}`));
  });
  admin("DELETE", `/api/admin/categories/${cat.id}`).its("status").should("eq", 200);
}

Cypress.Commands.add("deleteCategoriesNamed", (name) => {
  cy.findCategories(name).then((cats) => cats.forEach((c) => deleteCategoryTree(c)));
});

/** Makes sure a main category exists and remembers its id. */
Cypress.Commands.add("ensureMainCategory", (name) => {
  cy.findCategories(name).then((cats) => {
    const main = cats.find((c) => c.parentId === null);
    if (main) {
      ctx.ids[name] = main.id;
      return;
    }
    admin("POST", "/api/admin/categories", { name, parentId: null }).then((res) => {
      expect(res.status, `create main category ${name}`).to.eq(201);
      ctx.ids[name] = res.body.data.id;
    });
  });
});

/** Makes sure a sub-category exists under the given main category and remembers its id. */
Cypress.Commands.add("ensureSubCategory", (name, parentName) => {
  cy.ensureMainCategory(parentName).then(() => {
    const parentId = ctx.ids[parentName];
    cy.findCategories(name).then((cats) => {
      const sub = cats.find((c) => c.parentId === parentId);
      if (sub) {
        ctx.ids[name] = sub.id;
        return;
      }
      admin("POST", "/api/admin/categories", { name, parentId }).then((res) => {
        expect(res.status, `create sub-category ${name}`).to.eq(201);
        ctx.ids[name] = res.body.data.id;
      });
    });
  });
});

/** Leaves exactly one plant (with this name) in the sub-category. */
Cypress.Commands.add("setOnlyPlant", (plantName, subName) => {
  const subId = ctx.ids[subName];
  admin("GET", `/api/admin/plants?categoryId=${subId}&size=100`).then((res) =>
    res.body.data.content.forEach((p) => admin("DELETE", `/api/admin/plants/${p.id}`))
  );
  admin("GET", `/api/admin/plants?search=${encodeURIComponent(plantName)}&size=100`).then((res) =>
    res.body.data.content
      .filter((p) => p.name.toLowerCase() === plantName.toLowerCase())
      .forEach((p) => admin("DELETE", `/api/admin/plants/${p.id}`))
  );
  admin("POST", "/api/admin/plants", { name: plantName, categoryId: subId, price: 12.5, quantity: 5 }).then((res) => {
    expect(res.status, `create plant ${plantName}`).to.eq(201);
    ctx.ids[plantName] = res.body.data.id;
  });
});

// ---------- user test data helpers ----------

/** Removes test accounts so a registration test can run again (no delete API exists; see cypress.config.js). */
Cypress.Commands.add("deleteUsers", (usernames, emails = []) => {
  return cy.task("deleteUsers", { usernames, emails });
});

/** The Client account with exactly this username (case-insensitive), or null. */
Cypress.Commands.add("findUser", (username) => {
  // null, not undefined: a cy.then() that returns undefined passes the previous subject on instead.
  return admin("GET", `/api/admin/users?search=${encodeURIComponent(username)}&size=100`).then(
    (res) => res.body.data.content.find((u) => u.username.toLowerCase() === username.toLowerCase()) || null
  );
});

/**
 * Makes sure a Client account exists and is Active, and remembers its id as {username}.
 * A missing account is registered through the public API with simple test data.
 */
Cypress.Commands.add("ensureActiveClient", (username) => {
  cy.findUser(username).then((found) => {
    if (found) return found;
    const name = username.replace(/_/g, "");
    return cy
      .api("POST", "/api/client/public/auth/register", {
        fullName: `Test ${name}`,
        email: `${name}@test.com`,
        username,
        password: "Test@1234",
        confirmPassword: "Test@1234",
      })
      .then((res) => {
        expect(res.status, `register ${username}`).to.eq(201);
        return res.body.data;
      });
  }).then((user) => {
    ctx.ids[username] = user.id;
    if (user.status !== "ACTIVE") {
      admin("PATCH", `/api/admin/users/${user.id}/activate`).its("status").should("eq", 200);
    }
  });
});
