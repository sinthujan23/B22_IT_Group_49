// Section 1 (225096H) - helper functions used by the Sales steps.
// Logins, test plants and the scenario data come from 224164H's Section 1 helpers.
import { s1, plant } from "./context_224164H";
import { s1Api, s1TestSubCategoryId, s1CreatePlant } from "./helpers_224164H";

/** All recorded sales (Admin sales and Client purchases) of a plant created in this scenario. */
export function salesOf(createdPlant) {
  const query = `search=${encodeURIComponent(createdPlant.name)}&size=100`;
  return s1Api("GET", `/api/admin/sales?${query}`, { token: s1.adminToken }).then((res) => {
    expect(res.status, "read the sales list").to.eq(200);
    return res.body.data.content.filter((sale) => sale.plantId === createdPlant.id);
  });
}

/** The only recorded sale of the plant with the given base name. */
export function onlySaleOf(baseName) {
  return salesOf(plant(baseName)).then((sales) => {
    expect(sales, `recorded sales of ${plant(baseName).name}`).to.have.length(1);
    return sales[0];
  });
}

/** Creates the plants one after the other. rows = [{ name, price, stock }]. */
export function createPlantsForSale(rows) {
  s1TestSubCategoryId(s1.adminToken).then((subCategoryId) => {
    s1.subCategoryId = subCategoryId;
    rows.forEach(({ name, price, stock }) => {
      s1CreatePlant(s1.adminToken, subCategoryId, name, Number(price), Number(stock)).then((created) => {
        s1.plants[name] = created;
      });
    });
  });
}

/** Plant names in the order the app should list them (A to Z, ignoring letter case). */
export function sortedByName(names) {
  return [...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
}

/** Deletes the plants this scenario created, with their sales. Nothing else is deleted. */
export function removeScenarioData() {
  if (!s1.adminToken) return;
  Object.values(s1.plants).forEach((created) => {
    salesOf(created).then((sales) => {
      sales.forEach((sale) => s1Api("DELETE", `/api/admin/sales/${sale.id}`, { token: s1.adminToken }));
    });
    s1Api("DELETE", `/api/admin/plants/${created.id}`, { token: s1.adminToken }).then((res) => {
      if (res.status !== 200) cy.log(`Test plant ${created.name} was not removed (status ${res.status})`);
    });
  });
}
