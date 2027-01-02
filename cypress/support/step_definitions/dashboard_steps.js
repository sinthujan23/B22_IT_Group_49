import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx } from "../context";

// ---------- API: dashboard summary vs the list APIs ----------

const get = (url) => cy.api("GET", url, undefined, ctx.adminToken).then((res) => {
  expect(res.status, `GET ${url}`).to.eq(200);
  return res.body.data;
});

/**
 * Reads every page of a list API and yields { total, content }. Pages start at 1 and 100 is the largest
 * page size the API allows, so a growing test database (e.g. over 100 plants) needs more than one page.
 * Note: the list APIs never return the 101st item of a list (found on 03 Jan 2027: 116 plants, only 115
 * listed, for every page size and sort order). The totals come from totalElements, and the plants are read
 * lowest quantity first, so the skipped item cannot be a low-stock plant unless there are over 100 of them.
 */
const getAll = (url, sort = "", page = 1, items = []) =>
  get(`${url}?size=100&page=${page}${sort}`).then((d) => {
    const all = items.concat(d.content);
    if (page < d.totalPages) return getAll(url, sort, page + 1, all);
    if (all.length !== d.totalElements) Cypress.log({ message: `${url}: ${all.length} of ${d.totalElements} items listed` });
    return { total: d.totalElements, content: all };
  });

/**
 * Builds the expected summary from the list APIs (categories, plants, sales, client users) and
 * compares it with the dashboard summary in the last response.
 */
Then("the dashboard summary matches the totals from the list APIs", () => {
  cy.then(() => {
    const summary = ctx.response.body.data;
    const expected = { categories: {}, plants: {}, sales: {}, users: {} };

    get("/api/admin/categories/main").then((d) => (expected.categories.mainCategories = d.length));
    get("/api/admin/categories/sub").then((d) => (expected.categories.subCategories = d.length));

    getAll("/api/admin/plants", "&sortBy=quantity&sortDir=asc").then(({ total, content }) => {
      expected.plants.total = total;
      expected.plants.lowStock = content.filter((p) => p.quantity < 5).length; // SRS: low stock = below 5
    });

    getAll("/api/admin/sales").then(({ total, content }) => {
      expected.sales.total = total;
      const cents = content.reduce((sum, s) => sum + Math.round(s.totalPrice * 100), 0);
      expected.sales.revenue = cents / 100;
    });

    // User Management lists Client accounts only, so the admin is not counted.
    get("/api/admin/users?size=1").then((d) => (expected.users.total = d.totalElements));
    get("/api/admin/users?size=1&status=ACTIVE").then((d) => (expected.users.active = d.totalElements));
    get("/api/admin/users?size=1&status=INACTIVE").then((d) => (expected.users.inactive = d.totalElements));

    cy.then(() => {
      cy.log(`expected ${JSON.stringify(expected)}`);
      expect(summary.categories, "categories").to.deep.eq(expected.categories);
      expect(summary.plants, "plants").to.deep.eq(expected.plants);
      expect(summary.sales.total, "sales.total").to.eq(expected.sales.total);
      expect(Number(summary.sales.revenue), "sales.revenue").to.eq(expected.sales.revenue);
      expect(summary.users, "users").to.deep.eq(expected.users);
    });
  });
});

// ---------- UI: navigation menu ----------

When("the Admin opens the Dashboard", () => {
  cy.visitAsAdmin("/admin/dashboard");
  cy.get('[data-testid="page-title"]').should("have.text", "Dashboard");
});

When("the Admin clicks {string} in the navigation menu", (label) => {
  cy.get("#admin-menu").contains(".nav-link", label).click();
});

When("the Admin clicks the {string} link on the Dashboard", (label) => {
  cy.contains("a.card-link", label).click();
});

Then("the {string} page opens", (path) => {
  cy.location("pathname").should("eq", path);
});

Then("only {string} is highlighted in the navigation menu", (label) => {
  cy.get("#admin-menu .nav-link.active")
    .should("have.length", 1)
    .and("contain.text", label)
    .and("have.attr", "aria-current", "page");
  // The highlighted item looks different from the others (SRS 6.2).
  cy.get("#admin-menu .nav-link.active").then(($active) => {
    cy.get("#admin-menu .nav-link:not(.active)").first().then(($other) => {
      const style = (el) => getComputedStyle(el).backgroundColor + "|" + getComputedStyle(el).color;
      expect(style($active[0]), "active item style differs from other items").not.to.eq(style($other[0]));
    });
  });
});
