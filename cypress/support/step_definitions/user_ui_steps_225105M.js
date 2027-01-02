// User Management UI steps added for the test cases of 225105M.
import { When, Then } from "@badeball/cypress-cucumber-preprocessor";

const GREEN = "rgb(25, 135, 84)"; // Bootstrap success (Active badge, SRS 6.6.1)
const GREY = "rgb(108, 117, 125)"; // Bootstrap secondary (Inactive badge)
const table = '[data-testid="users-table"]';
const rows = `${table} tbody tr`;
const usernameCells = `${table} tbody td.user-username`;
const rowOf = (username) => cy.contains(usernameCells, new RegExp(`^${username}$`)).parent("tr");

const readRows = ($rows) =>
  [...$rows]
    .filter((tr) => tr.querySelector("td.user-username"))
    .map((tr) => ({
      username: tr.querySelector("td.user-username").textContent.trim(),
      email: tr.querySelector("td.user-email").textContent.trim(),
      registered: tr.querySelector("td.user-registered"),
      badge: tr.querySelector(".user-status .badge"),
      buttons: [...tr.querySelectorAll("td:last-child button, td:last-child a")],
    }));

/** Waits until every row shown matches the search text (or the empty message is shown). */
const waitForSearchResult = (text) => {
  cy.get(rows).should(($rows) => {
    if ($rows.find('[data-testid="users-empty"]').length) return;
    readRows($rows).forEach((r) =>
      expect(`${r.username} ${r.email}`.toLowerCase(), "row matches the search").to.contain(text.toLowerCase())
    );
  });
};

// ---------- navigation ----------

When("the Admin opens the Users page with {int} rows per page", (size) => {
  cy.visitAsAdmin(`/admin/users?size=${size}`);
  cy.get('[data-testid="page-title"]').should("have.text", "Users");
  // every user is on this one page
  cy.get('[data-testid="list-summary"]').should(($s) => {
    const total = Number(($s.text().match(/of (\d+) users?/) || [])[1]);
    expect(total, "users in total").to.be.greaterThan(0);
    expect(Cypress.$(usernameCells).length, "all users shown on one page").to.eq(total);
  });
});

When("the Admin refreshes the page", () => {
  cy.reload();
  cy.get(usernameCells).should("have.length.greaterThan", 0);
});

// ---------- search ----------

Then("the user search box shows the placeholder {string}", (placeholder) => {
  cy.get('[data-testid="user-search"]').should("have.attr", "placeholder", placeholder);
});

When("the Admin searches users for {string} and presses Enter", (text) => {
  cy.get('[data-testid="user-search"]').clear().type(`${text}{enter}`);
  waitForSearchResult(text);
});

When("the Admin searches users for {string} and clicks Search", (text) => {
  cy.get('[data-testid="user-search"]').clear().type(text);
  cy.get('[data-testid="user-search-button"]').click();
  waitForSearchResult(text);
});

Then("only the user {string} is listed", (username) => {
  cy.get(rows).should(($rows) => expect(readRows($rows).map((r) => r.username)).to.deep.eq([username]));
});

Then("no user rows are shown and {string} is displayed", (text) => {
  cy.get('[data-testid="users-empty"]').should("have.text", text);
  cy.get(rows).should("have.length", 1);
  cy.get(usernameCells).should("not.exist");
});

Then("the user {string} is listed", (username) => {
  rowOf(username).should("be.visible");
});

Then("the user {string} is not listed", (username) => {
  cy.get(rows).should(($rows) => expect(readRows($rows).map((r) => r.username)).not.to.include(username));
});

// ---------- list layout ----------

Then(
  "the users table has the columns {string}, {string}, {string}, {string}, {string} and {string}",
  (...columns) => {
    cy.get(`${table} thead th`).then(($th) => {
      expect([...$th].map((th) => th.textContent.trim())).to.deep.eq(columns);
    });
  }
);

Then("the users are sorted by Registered Date, newest first", () => {
  cy.get(rows).should(($rows) => {
    const times = readRows($rows).map((r) => Date.parse(r.registered.title));
    expect(times.length, "users listed").to.be.greaterThan(1);
    expect(times, "Registered Date, newest first").to.deep.eq([...times].sort((a, b) => b - a));
  });
});

Then("every Registered Date shows only the date, in Sri Lanka time", () => {
  cy.get(rows).should(($rows) => {
    readRows($rows).forEach((r) => {
      const shown = r.registered.textContent.trim();
      const expected = new Date(r.registered.title).toLocaleDateString("en-GB", {
        timeZone: "Asia/Colombo",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      expect(shown, `${r.username}: date only, e.g. "26 Nov 2026"`).to.match(/^\d{2} [A-Z][a-z]{2,3} \d{4}$/);
      expect(shown, `${r.username}: Sri Lanka date of ${r.registered.title}`).to.eq(expected);
    });
  });
});

const checkStatusRows = (status, colour, className, action) => {
  cy.get(rows).should(($rows) => {
    const matching = readRows($rows).filter((r) => r.badge.textContent.trim() === status);
    expect(matching.length, `${status} users listed`).to.be.greaterThan(0);
    matching.forEach((r) => {
      expect(r.badge.classList.contains(className), `${r.username}: ${className} badge`).to.eq(true);
      expect(getComputedStyle(r.badge).backgroundColor, `${r.username}: badge colour`).to.eq(colour);
      expect(r.buttons.map((b) => b.textContent.trim()), `${r.username}: action`).to.deep.eq([action]);
    });
  });
};

Then("every Active user has a green {string} badge and a {string} action", (status, action) => {
  checkStatusRows(status, GREEN, "text-bg-success", action);
});

Then("every Inactive user has a grey {string} badge and an {string} action", (status, action) => {
  checkStatusRows(status, GREY, "text-bg-secondary", action);
});

Then("the status of {string} is {string} shown in green", (username, status) => {
  rowOf(username)
    .find(".user-status .badge")
    .should("have.text", status)
    .and("have.class", "text-bg-success")
    .and("have.css", "background-color", GREEN);
});

Then("no Edit, Delete or Reset Password option is shown", () => {
  cy.get(rows).should(($rows) => {
    readRows($rows).forEach((r) =>
      r.buttons.forEach((b) =>
        expect(b.textContent.trim(), `${r.username}: action`).to.be.oneOf(["Activate", "Deactivate"])
      )
    );
  });
  cy.get("main, body").first().should(($page) => {
    expect($page.find("button, a").filter((i, el) => /\b(Edit|Delete|Reset Password)\b/.test(el.textContent)))
      .to.have.length(0);
  });
});

// ---------- status changes ----------

When("status change requests are recorded", () => {
  cy.intercept("PATCH", "/api/admin/users/*/*").as("statusChange");
});

Then("no status change request is sent", () => {
  // give the page time to send a request after the dialog has closed
  cy.wait(1000);
  cy.get("@statusChange.all").then((calls) => {
    const sent = calls.map((c) => `${c.request.method} ${new URL(c.request.url).pathname}`);
    expect(sent, "status change requests sent").to.deep.eq([]);
  });
});

When("the Admin clicks Activate on the {string} row", (username) => {
  rowOf(username).find(".btn-activate").should("contain.text", "Activate").click();
});

Then("the user is activated without a confirmation dialog", () => {
  cy.wait("@statusChange").then(({ request, response }) => {
    expect(new URL(request.url).pathname, "request").to.match(/\/activate$/);
    expect(response.statusCode, "status").to.eq(200);
  });
  cy.get(".modal.show").should("not.exist");
});

// ---------- status filter ----------

Then("the status filter shows {string}", (label) => {
  cy.get('[data-testid="user-status-filter"] option:selected').should("have.text", label);
});

When("the Admin selects {string} in the status filter", (label) => {
  cy.get('[data-testid="user-status-filter"]').select(label);
});

Then("only Inactive users are listed", () => {
  cy.get(rows).should(($rows) => {
    const statuses = readRows($rows).map((r) => r.badge.textContent.trim());
    expect(statuses.length, "users listed").to.be.greaterThan(0);
    expect([...new Set(statuses)], "statuses listed").to.deep.eq(["Inactive"]);
  });
});

Then("both Active and Inactive users are listed", () => {
  cy.get(rows).should(($rows) => {
    const statuses = new Set(readRows($rows).map((r) => r.badge.textContent.trim()));
    expect([...statuses].sort(), "statuses listed").to.deep.eq(["Active", "Inactive"]);
  });
});

// ---------- Client session (TC_S3_UI_018) ----------

When("the Client reloads the {string} page", (path) => {
  cy.visit(path); // the Client session is still in localStorage
});

Then("the Client is sent to the Client login page", () => {
  cy.location("pathname").should("eq", "/client/login");
});
