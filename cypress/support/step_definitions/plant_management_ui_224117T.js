
import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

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

When("the admin enters valid plant details with price {string}", (price) => {
  zeroPricePlantName = `Zero Price Test ${Date.now()}`;

  enterPlantDetails({
    name: zeroPricePlantName,
    category: "5",
    price: price,
    quantity: "5"
  });
});

// ======================================================
// COMMON VALIDATION - PLANT NOT CREATED
// Only ONE definition for all scenarios
// ======================================================

Then("the plant should not be created", () => {
  if (zeroPricePlantName) {
    cy.visitAsAdmin("/admin/plants");

    cy.get("#plants-body").should("be.visible");

    cy.get("#plants-body").should(($body) => {
      expect($body.text()).not.to.include(zeroPricePlantName);
    });

    zeroPricePlantName = null;
  } else {
    cy.url().should("include", "/admin/plants/add");
  }
});

// ======================================================
// BUG-004 - DELETE ONLY PLANT ON LAST PAGE
// ======================================================

let previousPageNumber;
let lastPageNumber;
let lastPlantName;

Given("the admin navigates to the last page containing only one plant", () => {
  cy.get("#plants-body tr").should("have.length.greaterThan", 0);

  const goToLastPage = () => {
    cy.get('[data-testid="pagination-next"]').then(($next) => {
      if (!$next.is(":disabled")) {
        cy.wrap($next).click();

        cy.get("#plants-body tr").should("have.length.greaterThan", 0);

        goToLastPage();
      } else {
        cy.get('[data-testid="current-page"]')
          .invoke("text")
          .then((pageText) => {
            lastPageNumber = Number(pageText.trim());
            previousPageNumber = lastPageNumber - 1;

            expect(lastPageNumber).to.be.greaterThan(1);
          });

        cy.get("#plants-body tr").then(($rows) => {
          expect($rows.length).to.equal(1);

          lastPlantName = $rows.first()
            .find("td")
            .eq(0)
            .text()
            .trim();
        });
      }
    });
  };

  goToLastPage();
});

When("the admin deletes the only plant on the last page", () => {
  cy.on("window:confirm", () => true);

  cy.contains("#plants-body tr", lastPlantName)
    .find('[data-testid="delete-plant"]')
    .click();
});

Then("the admin should be navigated to the previous page", () => {
  cy.get('[data-testid="current-page"]')
    .should(($page) => {
      const currentPage = Number($page.text().trim());

      expect(currentPage).to.equal(previousPageNumber);
    });
});

Then("the previous page should display plants", () => {
  cy.get("#plants-body tr")
    .should("have.length.greaterThan", 0);
});
