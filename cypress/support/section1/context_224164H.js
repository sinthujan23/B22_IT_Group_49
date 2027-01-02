// Section 1 (224164H) - data shared between the steps of one scenario.
// Kept separate from the group's ctx (../context.js) so Section 1 and Section 3 never overwrite
// each other's data. Only the last API response is stored in the group's ctx, so the group's
// steps "the response status is {int}" and "the response message is {string}" can check it.
import { ctx as groupCtx } from "../context";

// Accounts used by Section 1 (see docs/SECTION1.md).
export const ACCOUNTS = {
  admin: { username: "admin", password: "Admin@123" },
  A: { username: "user", password: "User@123" }, // default Client account
  B: { username: "kavi_seed", password: "Plant@123" }, // seeded when the app starts (docs/SECTION1.md)
};

export const s1 = (globalThis.__s1Ctx = globalThis.__s1Ctx || {
  adminToken: null,
  clients: {}, // "A", "B", "new" -> login data { token, expiresAt, user }
  plants: {}, // base name used in the feature, e.g. "Aloe Vera" -> { id, name, price, quantity }
  purchases: {}, // base plant name -> purchase data returned by the API
  subCategoryId: null,
});

export function resetS1() {
  s1.adminToken = null;
  s1.clients = {};
  s1.plants = {};
  s1.purchases = {};
  s1.subCategoryId = null;
}

/** Stores the last API response (in the group's ctx, read by the group's response steps). */
export function keep(res) {
  groupCtx.response = res;
}

/** The last API response. */
export function lastResponse() {
  return groupCtx.response;
}

/** The plant created in this scenario under the given base name. */
export function plant(baseName) {
  const found = s1.plants[baseName];
  if (!found) throw new Error(`No plant "${baseName}" was created in this scenario`);
  return found;
}

/** The login of Client "A", "B" or "new". */
export function client(key) {
  const found = s1.clients[key];
  if (!found) throw new Error(`Client ${key} is not logged in in this scenario`);
  return found;
}
