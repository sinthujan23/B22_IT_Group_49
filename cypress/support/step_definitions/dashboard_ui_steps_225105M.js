// Dashboard UI steps added for the test case TC_S3_UI_030 of 225105M:
// every Dashboard value is compared with what the list pages show.
import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx } from "../context";

const number = (text) => Number(String(text).replace(/,/g, ""));
const money = (value) => value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const DASHBOARD = {
  "Main categories": "dashboard-main-categories",
  "Sub-categories": "dashboard-sub-categories",
  "Total plants": "dashboard-total-plants",
  "Low stock": "dashboard-low-stock",
  "Total sales": "dashboard-total-sales",
  "Total revenue": "dashboard-total-revenue",
  "Total users": "dashboard-total-users",
  "Active users": "dashboard-active-users",
  "Inactive users": "dashboard-inactive-users",
};

When("the Admin notes every Dashboard value", () => {
  ctx.dashboard = {};
  Object.entries(DASHBOARD).forEach(([label, testId]) => {
    cy.get(`[data-testid="${testId}"]`)
      .should(($v) => expect($v.text().trim(), label).to.match(/^\d[\d,]*(\.\d+)?$/))
      .then(($v) => (ctx.dashboard[label] = $v.text().trim()));
  });
});

/** Opens a list page with up to 100 rows, checks that every row is on that page, then reads it. */
const readListPage = (path, noun, read) => {
  cy.visitAsAdmin(`${path}?size=100`);
  cy.get('[data-testid="list-summary"]')
    .should(($s) => expect($s.text(), `${path} summary`).to.match(new RegExp(`^Showing .* of \\d+ ${noun}`)))
    .then(($s) => {
      const total = number($s.text().match(/of ([\d,]+) /)[1]);
      cy.get(".data-table tbody tr").should(($rows) => expect($rows.length, `${path}: all rows on one page`).to.eq(total));
      cy.get(".data-table tbody").then(($tbody) => read($tbody, total));
    });
};

When("the Admin counts the rows on the Categories, Plants, Sales and Users pages", () => {
  const list = (ctx.listPages = {});

  readListPage("/admin/categories", "categor", ($tbody) => {
    const parents = [...$tbody.find("td.category-parent")].map((td) => td.textContent.trim());
    list["Main categories"] = String(parents.filter((p) => p === "—").length);
    list["Sub-categories"] = String(parents.filter((p) => p !== "—").length);
  });

  readListPage("/admin/plants", "plant", ($tbody, total) => {
    list["Total plants"] = String(total);
    list["Low stock"] = String($tbody.find(".badge-low").length); // plants with the "Low" badge
  });

  readListPage("/admin/sales", "sale", ($tbody, total) => {
    list["Total sales"] = String(total);
    const cents = [...$tbody.find("td.sale-total")].reduce((sum, td) => sum + Math.round(number(td.textContent) * 100), 0);
    list["Total revenue"] = money(cents / 100);
  });

  readListPage("/admin/users", "user", ($tbody, total) => {
    list["Total users"] = String(total);
    list["Active users"] = String($tbody.find(".user-status .badge.status-active").length);
    list["Inactive users"] = String($tbody.find(".user-status .badge.status-inactive").length);
  });
});

Then("the Dashboard revenue is shown with two decimal places", () => {
  cy.then(() => expect(ctx.dashboard["Total revenue"], "Total revenue").to.match(/^\d{1,3}(,\d{3})*\.\d{2}$/));
});

Then("every Dashboard value matches its list page", () => {
  cy.then(() => {
    const rows = Object.keys(DASHBOARD).map((label) => ({
      label,
      dashboard: label === "Total revenue" ? ctx.dashboard[label] : String(number(ctx.dashboard[label])),
      listPage: ctx.listPages[label],
    }));
    rows.forEach((r) => cy.log(`${r.label}: Dashboard ${r.dashboard} | list page ${r.listPage}`));
    const different = rows.filter((r) => r.dashboard !== r.listPage).map((r) => `${r.label}: Dashboard ${r.dashboard}, list page ${r.listPage}`);
    expect(different, "Dashboard values that differ from the list pages").to.deep.eq([]);
  });
});
