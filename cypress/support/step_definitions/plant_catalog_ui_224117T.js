import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

// TC_S2_UI-29: Filter public catalog by sub-category

Given("the guest opens the public Plant Catalog", () => {
    cy.visit("/client/plants");
  });
  
  When("the guest selects the {string} sub-category", (category) => {
    cy.get('[data-testid="catalog-category-filter"]')
      .select(category);
  });
  
  Then("the catalog should display the plant {string}", (plantName) => {
    cy.contains(plantName).should("be.visible");
  });
  
  Then("the catalog should not display the plant {string}", (plantName) => {
    cy.contains(plantName).should("not.exist");
  });

  