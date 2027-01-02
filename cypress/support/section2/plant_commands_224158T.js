import { ctx } from "../context";

// Section 2 (224158T) test data helpers for plants. Everything goes through the Admin API.
// Only the plants named in the test cases are created, changed or removed.

const admin = (method, url, body) => cy.api(method, url, body, ctx.adminToken);
const sameName = (a, b) => a.toLowerCase() === b.toLowerCase();

/** Reads every page of an Admin list and yields all its records. */
function readAll(url, page = 1, found = []) {
  const join = url.includes("?") ? "&" : "?";
  return admin("GET", `${url}${join}size=100&page=${page}`).then((res) => {
    expect(res.status, `GET ${url}`).to.eq(200);
    const all = found.concat(res.body.data.content);
    return page < res.body.data.totalPages ? readAll(url, page + 1, all) : cy.wrap(all, { log: false });
  });
}

Cypress.Commands.add("allPlants", () => readAll("/api/admin/plants"));

/** The plant with exactly this name (case-insensitive), or null. */
Cypress.Commands.add("findPlant", (name) => {
  return readAll(`/api/admin/plants?search=${encodeURIComponent(name)}`).then(
    (plants) => plants.find((p) => sameName(p.name, name)) || null
  );
});

/** Makes sure the plant exists with exactly these values, and remembers its id as {name}. */
Cypress.Commands.add("ensurePlant", (name, subCategory, price, quantity) => {
  const body = { name, categoryId: ctx.ids[subCategory], price, quantity };
  expect(body.categoryId, `id of sub-category ${subCategory}`).to.be.a("number");
  cy.findPlant(name).then((found) => {
    const save = found
      ? admin("PUT", `/api/admin/plants/${found.id}`, body)
      : admin("POST", "/api/admin/plants", body);
    save.then((res) => {
      expect(res.status, `save plant ${name}`).to.be.oneOf([200, 201]);
      ctx.ids[name] = res.body.data.id;
    });
  });
});

/** Removes the plant if it exists, together with its sales (a plant with sales cannot be deleted). */
Cypress.Commands.add("removePlant", (name) => {
  cy.findPlant(name).then((plant) => {
    if (!plant) return;
    readAll("/api/admin/sales").then((sales) => {
      sales.filter((s) => s.plantId === plant.id).forEach((s) => admin("DELETE", `/api/admin/sales/${s.id}`));
    });
    admin("DELETE", `/api/admin/plants/${plant.id}`).its("status").should("eq", 200);
  });
});

/** Fills a new, separate sub-category with `count` plants: "Paging Plant 01", "Paging Plant 02", ... */
Cypress.Commands.add("createPagingPlants", (count, subCategory, mainCategory) => {
  cy.deleteCategoriesNamed(mainCategory);
  cy.ensureSubCategory(subCategory, mainCategory);
  cy.then(() => {
    // Created in reverse order, so a list sorted by ID is not sorted by name by accident.
    for (let i = count; i >= 1; i -= 1) {
      cy.ensurePlant(`Paging Plant ${String(i).padStart(2, "0")}`, subCategory, 10 + i, 10);
    }
  });
});
