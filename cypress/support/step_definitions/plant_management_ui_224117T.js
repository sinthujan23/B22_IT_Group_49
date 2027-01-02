
import { After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx } from "../context";

// ======================================================
// COMMON HELPERS
// ======================================================

const plantFields = {
  name: '[data-testid="plant-name"]',
  category: '[data-testid="plant-category"]',
  price: '[data-testid="plant-price"]',
  quantity: '[data-testid="plant-quantity"]',
  save: '[data-testid="plant-save"]',
  addButton: '[data-testid="add-plant"]'
};

const enterPlantDetails = ({
  name,
  category = "5",
  price = "5",
  quantity
}) => {
  cy.get(plantFields.name).clear().type(name);
  cy.get(plantFields.category).select(category);

  if (price !== null) {
    cy.get(plantFields.price).clear().type(price);
  }

  if (quantity !== null) {
    cy.get(plantFields.quantity).clear().type(quantity);
  }
};

// ======================================================
// COMMON AUTHENTICATION AND NAVIGATION
// ======================================================

Given("the admin is authenticated", () => {
  cy.getAdminToken();
});

Given("the admin opens the Plant Management page", () => {
  cy.visitAsAdmin("/admin/plants");
});

When("the admin opens the Add Plant page", () => {
  cy.get(plantFields.addButton).click();
});

When("the admin clicks the Add Plant button", () => {
  cy.get(plantFields.addButton).click();
});

When("the admin clicks the Save button", () => {
  cy.get(plantFields.save).click();
});

// ======================================================
// TC_S2_UI_06 - FILTER BY SUB-CATEGORY
// TC_S2_UI_07 - FILTER BY MAIN CATEGORY
// ======================================================

When("the admin selects the {string} category {string}", (type, category) => {
  cy.get('[data-testid="plant-category-filter"]')
    .find("option")
    .contains(category)
    .invoke("val")
    .then((categoryId) => {
      cy.intercept({
        method: "GET",
        pathname: "/api/admin/plants",
        query: {
          categoryId: String(categoryId)
        }
      }).as("filteredPlants");

      cy.get('[data-testid="plant-category-filter"]')
        .select(category);

      cy.wait("@filteredPlants").then((interception) => {
        expect(interception.response.statusCode).to.equal(200);
      });
    });
});

Then(
  "only plants belonging to the {string} sub-category should be displayed",
  (category) => {
    cy.get("#plants-body .category-sub").should(($categories) => {
      const values = [...$categories].map((element) =>
        element.textContent.trim()
      );

      expect(values.length).to.be.greaterThan(0);
      expect(values.every((value) => value === category)).to.equal(true);
    });
  }
);

Then(
  "only plants belonging to the {string} category and its sub-categories should be displayed",
  (category) => {
    const expectedSubCategories = {
      "All Big": ["Ind", "Outdoor"]
    };

    cy.get("#plants-body .category-sub").should(($categories) => {
      const values = [...$categories].map((element) =>
        element.textContent.trim()
      );

      expect(values.length).to.be.greaterThan(0);

      const expected = expectedSubCategories[category];

      if (expected) {
        expect(
          values.every((value) => expected.includes(value))
        ).to.equal(true);
      }
    });
  }
);

// ======================================================
// TC_S2_UI_08 - INVALID CATEGORY
// ======================================================

When("the admin navigates to the plant list with an invalid category ID", () => {
  cy.visitAsAdmin("/admin/plants?categoryId=999999");
});

Then("the plant list should display {string}", (message) => {
  cy.contains(message).should("be.visible");
});

// ======================================================
// TC_S2_UI_09 - ADD PLANT BUTTON NAVIGATION
// ======================================================

Then("the admin should navigate to the Add Plant page", () => {
  cy.url().should("include", "/admin/plants/add");
  cy.contains("Add Plant").should("be.visible");
});

// ======================================================
// TC_S2_UI_10 - EDIT ACTION NAVIGATION
// ======================================================

When("the admin clicks the Edit action for the first plant", () => {
  cy.get("#plants-body")
    .find("a.btn-edit")
    .first()
    .click();
});

Then("the admin should navigate to the Edit Plant page for that plant", () => {
  cy.url().should("match", /\/admin\/plants\/edit\/\d+$/);
  cy.contains("Edit Plant").should("be.visible");
});

// ======================================================
// TC_S2_UI_17 - QUANTITY IS REQUIRED
// ======================================================

When("the admin enters plant details with an empty quantity", () => {
  enterPlantDetails({
    name: "Snake Plant UI17",
    category: "5",
    price: "5",
    quantity: null
  });

  cy.get(plantFields.quantity).should("have.value", "");
});

Then("the quantity required validation message should be displayed", () => {
  cy.get('[data-testid="plant-quantity-error"]')
    .should("be.visible")
    .and("contain.text", "Quantity is required");
});

// ======================================================
// TC_S2_UI_18 - DECIMAL QUANTITY
// ======================================================

When("the admin enters plant details with decimal quantity", () => {
  enterPlantDetails({
    name: "Snake Plant UI18",
    category: "5",
    price: "5",
    quantity: "2.5"
  });
});

Then("the quantity whole number validation message should be displayed", () => {
  cy.get('[data-testid="plant-quantity-error"]')
    .should("be.visible")
    .and("contain.text", "Quantity must be a whole number");
});

// ======================================================
// TC_S2_UI_19 - EMPTY PRICE
// ======================================================

When("the admin enters plant details with an empty price", () => {
  enterPlantDetails({
    name: "Snake Plant UI19",
    category: "5",
    price: null,
    quantity: "6"
  });

  cy.get(plantFields.price).should("have.value", "");
});

Then("the price required validation message should be displayed", () => {
  cy.get('[data-testid="plant-price-error"]')
    .should("be.visible")
    .and("contain.text", "Price is required");
});

// ======================================================
// TC_S2_UI_20 - ZERO INITIAL QUANTITY
// ======================================================

When("the admin enters plant details with zero quantity", () => {
  enterPlantDetails({
    name: "Snake Plant UI20",
    category: "14",
    price: "5",
    quantity: "0"
  });
});

Then("the plant should be created successfully", () => {
  cy.url().should("include", "/admin/plants");
});

Then("the plant should appear in the Plant List with quantity zero and Low badge", () => {
  cy.get("#plants-body")
    .contains("tr", "Snake Plant UI20")
    .should("be.visible")
    .and("contain.text", "0")
    .and("contain.text", "Low");
});

// ======================================================
// COMMON EDIT ACTION
// ======================================================

When("the admin clicks Edit for plant {string}", (plantName) => {
  cy.contains("#plants-body tr", plantName)
    .find("a.btn-edit")
    .click();
});

// ======================================================
// TC_S2_UI_21 - NEGATIVE QUANTITY
// ======================================================

When("the admin changes the quantity to negative one", () => {
  cy.get(plantFields.quantity)
    .clear()
    .type("-1");
});

Then("the negative quantity validation message should be displayed", () => {
  cy.get('[data-testid="plant-quantity-error"]')
    .should("be.visible")
    .and("contain.text", "Quantity cannot be negative");
});

Then("the original plant quantity should remain {int}", (quantity) => {
  cy.reload();

  cy.get(plantFields.quantity)
    .should("have.value", String(quantity));
});

// ======================================================
// TC_S2_UI_22 - EXCESSIVE PRICE
// ======================================================

When("the admin changes the price to {string}", (price) => {
  cy.get(plantFields.price)
    .clear()
    .type(price);
});

Then("the maximum price validation message should be displayed", () => {
  cy.get('[data-testid="plant-price-error"]')
    .should("be.visible")
    .and("contain.text", "Price cannot exceed 10000.00");
});

Then("the original plant price should remain {string}", (price) => {
  cy.reload();

  cy.get(plantFields.price)
    .should("have.value", price);
});

// ======================================================
// BUG-003 - REJECT ZERO PRICE
// ======================================================

let zeroPricePlantName;

// Removes the test category and any plant this test saved in it.
After({ tags: "@BUG_003" }, () => {
  zeroPricePlantName = null;
  cy.getAdminToken();
  cy.deleteCategoriesNamed("QA Price");
});

When("the admin enters valid plant details with price {string}", (price) => {
  // Unique, and never longer than 25 characters (SRS 6.4.2). A longer name is rejected
  // because of the name, so the test would pass without checking the price at all.
  zeroPricePlantName = `Zero Price ${Date.now().toString(36)}`;

  cy.then(() => {
    enterPlantDetails({
      name: zeroPricePlantName,
      category: String(ctx.ids["Price Sub"]),
      price: price,
      quantity: "5"
    });
  });
});

// ======================================================
// COMMON VALIDATION - PLANT NOT CREATED
// Only ONE definition for all scenarios
// ======================================================

Then("the plant should not be created", () => {
  if (zeroPricePlantName) {
    // Wait until Save has finished: the page shows either an error or a success message.
    cy.get(".invalid-feedback:visible, #page-alert .alert:visible")
      .should("have.length.at.least", 1);

    // Ask the API, because the plant list shows only 10 plants per page.
    cy.findPlant(zeroPricePlantName).then((plant) => {
      expect(plant, `saved plant "${zeroPricePlantName}" with price 0`).to.equal(null);
    });
  } else {
    cy.url().should("include", "/admin/plants/add");
  }
});

// ======================================================
// BUG-004 - DELETE ONLY PLANT ON LAST PAGE
// ======================================================

let previousPageNumber;
let lastPlantName;

const pageButtons = '[data-testid="pagination"]';
const currentPage = `${pageButtons} [aria-current="page"]`;
const plantRows = "#plants-body tr[data-id]"; // the "No plants found" row has no data-id

// Removes the test category with all its plants.
After({ tags: "@BUG_004" }, () => {
  cy.getAdminToken();
  cy.deleteCategoriesNamed("QA Delete");
});

/** Opens the list of the test category and goes to page 2 (10 plants per page). */
const openSecondPage = () => {
  cy.then(() => cy.visitAsAdmin(`/admin/plants?categoryId=${ctx.ids["Last Page"]}`));
  cy.get(plantRows).should("have.length", 10);

  cy.intercept({ method: "GET", pathname: "/api/admin/plants", query: { page: "2" } }).as("page2");
  cy.get(pageButtons).contains("button", "Next").click();
  cy.wait("@page2");
  cy.get(currentPage).should("have.text", "2");
};

Given("the admin navigates to the last page containing only one plant", () => {
  // The test uses its own category, so it does not depend on the plants already in the database.
  cy.deleteCategoriesNamed("QA Delete");
  cy.ensureSubCategory("Last Page", "QA Delete");
  cy.then(() => {
    for (let i = 1; i <= 11; i += 1) {
      cy.ensurePlant(`Last Page ${String(i).padStart(2, "0")}`, "Last Page", 5, 10);
    }
  });

  // 10 plants on page 1 and 1 plant on page 2.
  openSecondPage();

  // Page 2 of the current app leaves out its first plant, so with 11 plants it is empty.
  // Then one more plant is added, so that page 2 shows exactly one plant.
  cy.get("#plants-body").then(($body) => {
    if ($body.find("tr[data-id]").length === 0) {
      cy.ensurePlant("Last Page 12", "Last Page", 5, 10);
      openSecondPage();
    }
  });

  cy.get(plantRows).should("have.length", 1);
  cy.get(`${plantRows} .plant-name`).invoke("text").then((name) => {
    lastPlantName = name.trim();
    previousPageNumber = 1;
  });
});

When("the admin deletes the only plant on the last page", () => {
  cy.then(() => {
    cy.contains(plantRows, lastPlantName).find(".btn-delete").click();
  });

  // The app asks in its own dialog, not in a browser confirm box.
  // It ignores clicks while it is still opening, so wait until the animation has finished.
  cy.window().then((win) =>
    cy.get('[data-testid="confirm-dialog"]').should(($dialog) => {
      expect(win.bootstrap.Modal.getInstance($dialog[0])._isTransitioning, "dialog finished opening").to.equal(false);
    })
  );
  cy.get('[data-testid="confirm-ok"]').click();
  cy.get('[data-testid="confirm-dialog"]').should("not.be.visible");
  cy.get('[data-testid="page-alert"]').should("contain.text", "Plant deleted successfully");
});

Then("the admin should be navigated to the previous page", () => {
  // The page buttons are hidden when only one page is left (SRS 2.4), so the page number
  // is read from the address: page 1 has no "page" value there.
  cy.location("search").should((search) => {
    const pageNumber = Number(new URLSearchParams(search).get("page") || 1);
    expect(pageNumber, "page shown after the delete").to.equal(previousPageNumber);
  });
});

Then("the previous page should display plants", () => {
  cy.get(plantRows).should("have.length.greaterThan", 0);
});
