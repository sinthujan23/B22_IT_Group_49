// Section 1 (224164H) - helper functions used by the Section 1 steps.
// They are plain functions (s1Api, s1CreatePlant, ...) and not Cypress custom commands, so they can
// never replace the group's commands with the same job (cy.api, cy.visitAsClient in ../commands.js).
import { ACCOUNTS } from "./context_224164H";

const CLIENT_SESSION_KEY = "qa.client.session"; // where the Client App keeps its login (client-auth.js)

let counter = 0;

/** A short unique ending for test data names, e.g. "k3f9a1". */
export function uniqueSuffix() {
  counter += 1;
  return Date.now().toString(36).slice(-5) + counter;
}

/**
 * Calls the API and returns the whole response, never failing on 4xx/5xx, so the
 * test itself can check the status code and message.
 */
export function s1Api(method, url, { token, body, headers = {} } = {}) {
  const allHeaders = { Accept: "application/json", ...headers };
  if (token) allHeaders.Authorization = `Bearer ${token}`;
  return cy.request({ method, url, body, headers: allHeaders, failOnStatusCode: false });
}

/** Logs in through the Admin API and returns the token. */
export function s1AdminToken() {
  return s1Api("POST", "/api/admin/auth/login", { body: ACCOUNTS.admin }).then((res) => {
    expect(res.status, "Admin login status").to.eq(200);
    return res.body.data.token;
  });
}

/** Logs in through the Client API and returns { token, expiresAt, user }. */
export function s1ClientLogin(username, password) {
  return s1Api("POST", "/api/client/public/auth/login", { body: { username, password } }).then((res) => {
    expect(
      res.status,
      `Client login for "${username}" (response: ${res.status} ${JSON.stringify(res.body.message)})`,
    ).to.eq(200);
    return res.body.data;
  });
}

/**
 * Returns the ID of the test sub-category, creating "AutoMain > AutoSub" the first time.
 * Category names must be 3-10 characters (SRS 6.3.2).
 */
export function s1TestSubCategoryId(adminToken) {
  const findOrCreate = (name, parentId) =>
    s1Api("GET", `/api/admin/categories?search=${name}&size=100`, { token: adminToken }).then((res) => {
      const found = res.body.data.content.find(
        (c) => c.name === name && (c.parentId || null) === (parentId || null),
      );
      if (found) return found.id;
      return s1Api("POST", "/api/admin/categories", { token: adminToken, body: { name, parentId } }).then(
        (created) => {
          expect(created.status, `create category ${name}`).to.eq(201);
          return created.body.data.id;
        },
      );
    });
  return findOrCreate("AutoMain", null).then((mainId) => findOrCreate("AutoSub", mainId));
}

/**
 * Creates a plant with a unique name (the base name plus a short ending, max 25 characters)
 * and returns { id, name, price, quantity }.
 */
export function s1CreatePlant(adminToken, subCategoryId, baseName, price, quantity) {
  const name = `${baseName} ${uniqueSuffix()}`.slice(0, 25);
  return s1Api("POST", "/api/admin/plants", {
    token: adminToken,
    body: { name, categoryId: subCategoryId, price, quantity },
  }).then((res) => {
    expect(res.status, `create plant ${name}`).to.eq(201);
    return { id: res.body.data.id, name, price, quantity };
  });
}

/** Current stock of a plant, read through the Admin API. */
export function s1PlantStock(adminToken, plantId) {
  return s1Api("GET", `/api/admin/plants/${plantId}`, { token: adminToken }).then((res) => {
    expect(res.status, "read plant").to.eq(200);
    return res.body.data.quantity;
  });
}

/** All of a Client's purchases (up to 100), newest first. */
export function s1ClientPurchases(clientToken) {
  return s1Api("GET", "/api/client/purchases?size=100", { token: clientToken }).then((res) => {
    expect(res.status, "read My Purchases").to.eq(200);
    return res.body.data.content;
  });
}

/**
 * Opens a Client App page already logged in, by putting the login the app normally saves
 * after the login form into localStorage. Saves time compared with typing into the form.
 */
export function s1VisitAsClient(path, login) {
  return cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem(
        CLIENT_SESSION_KEY,
        JSON.stringify({
          token: login.token,
          expiresAt: login.expiresAt,
          username: login.user.username,
          fullName: login.user.fullName,
        }),
      );
    },
  });
}

/** Logs in on the Client App login page itself (used by the Guest redirect tests). */
export function s1LoginOnClientPage(username, password) {
  cy.get('[data-testid="login-username"]').clear().type(username);
  cy.get('[data-testid="login-password"]').clear().type(password, { log: false });
  cy.get('[data-testid="login-submit"]').click();
}
