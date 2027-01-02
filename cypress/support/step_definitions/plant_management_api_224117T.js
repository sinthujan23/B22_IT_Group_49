import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ctx } from "../context";

let secondPageResponse;

When("the admin requests the second page of plants with page size 3", () => {
  cy.api(
    "GET",
    "/api/admin/plants?page=2&size=3",
    null,
    ctx.adminToken
  ).then((response) => {
    secondPageResponse = response;
    cy.log(JSON.stringify(response.body));
  });
});

Then("the admin plant list API should return status 200", () => {
  expect(secondPageResponse.status).to.equal(200);
});

// TC_S2_API_05

let pageZeroResponse;

When("the admin requests the plant list with page number zero", () => {
  cy.api(
    "GET",
    "/api/admin/plants?page=0",
    null,
    ctx.adminToken
  ).then((response) => {
    pageZeroResponse = response;

    cy.log("Page zero response: " + JSON.stringify(response.body));
  });
});

Then("the admin plant list API should return status 400", () => {
  expect(pageZeroResponse.status).to.equal(400);
});

// TC_S2_API_07

let invalidSortResponse;

When("the admin requests the plant list with invalid sorting direction", () => {
  cy.api(
    "GET",
    "/api/admin/plants?sortDir=up",
    null,
    ctx.adminToken
  ).then((response) => {
    invalidSortResponse = response;

    cy.log("Invalid sorting response: " + JSON.stringify(response.body));
  });
});

Then("the admin plant list API should reject the invalid sorting direction", () => {
  expect(invalidSortResponse.status).to.be.oneOf([400, 422]);

  expect(JSON.stringify(invalidSortResponse.body).toLowerCase())
    .to.match(/sort|direction|invalid/);
});

// TC_S2_API_08

let descendingNameResponse;

When("the admin requests the plant list sorted by name in descending order", () => {
  cy.api(
    "GET",
    "/api/admin/plants?sortBy=name&sortDir=desc&size=100",
    null,
    ctx.adminToken
  ).then((response) => {
    descendingNameResponse = response;

    cy.log("Descending response: " + JSON.stringify(response.body));
  });
});

Then("the plant names should be in descending alphabetical order", () => {
  const plants = descendingNameResponse.body.data.content;

  const actualNames = plants.map((plant) => plant.name);

  const expectedNames = [...actualNames].sort((a, b) =>
    b.localeCompare(a)
  );

  expect(actualNames).to.deep.equal(expectedNames);

  cy.log("Sorted plant names: " + JSON.stringify(actualNames));
});

// TC_S2_API_09

let beyondLastPageResponse;

When("the admin requests a page beyond the last page", () => {

  cy.api(
    "GET",
    "/api/admin/plants?page=99999&size=10",
    null,
    ctx.adminToken
  ).then((response) => {

    beyondLastPageResponse = response;

    cy.log("Beyond last page response: " + JSON.stringify(response.body));

  });
});

Then("the requested page should contain no plants", () => {

  const plants = beyondLastPageResponse.body.data.content;

  expect(plants).to.be.an("array");
  expect(plants).to.have.length(0);

});

// Shared response variable for plant creation API tests
let createPlantResponse;


// TC_S2_API-21: Reject plant name shorter than 3 characters

When("the admin creates a plant with a name shorter than 3 characters", () => {
  const plantData = {
    name: "Ab",
    categoryId: 14,
    price: 5,
    quantity: 7
  };

  cy.api("POST", "/api/admin/plants", plantData, ctx.adminToken)
    .then((response) => {
      createPlantResponse = response;
      cy.log("Short name API response: " + JSON.stringify(response.body));
    });
});


// TC_S2_API-23: Reject negative quantity

When("the admin creates a plant with a negative quantity", () => {
  const plantData = {
    name: "NegQty23",
    categoryId: 14,
    price: 5,
    quantity: -5
  };

  cy.api("POST", "/api/admin/plants", plantData, ctx.adminToken)
    .then((response) => {
      createPlantResponse = response;
      cy.log("Negative quantity API response: " + JSON.stringify(response.body));
    });
});


// Shared Then steps

Then("the plant creation API should return status 400", () => {
  expect(createPlantResponse.status).to.equal(400);
});

Then("the error message should be {string}", (message) => {
  expect(JSON.stringify(createPlantResponse.body)).to.include(message);
});


// TC_S2_API-25: Reject plant details request without token

let unauthorizedPlantResponse;

When("the admin requests plant details without an authentication token", () => {
  const plantId = 98; // Replace with your existing ApiLookupPlant ID

  cy.api(
    "GET",
    `/api/admin/plants/${plantId}`,
    null,
    null
  ).then((response) => {
    unauthorizedPlantResponse = response;

    cy.log("Unauthorized API response: " + JSON.stringify(response.body));
  });
});

Then("the plant details API should return status 401", () => {
  expect(unauthorizedPlantResponse.status).to.equal(401);
});

Then("the response should not contain protected plant details", () => {
  expect(unauthorizedPlantResponse.body).not.to.have.property("data");
});


// TC_S2_API-28: Admin GET plant by ID

let plantDetailsResponse;

const apiLookupPlantId = 98; // Replace with actual ApiLookupPlant ID

When("the admin requests the details of ApiLookupPlant", () => {
  cy.api(
    "GET",
    `/api/admin/plants/${apiLookupPlantId}`,
    null,
    ctx.adminToken
  ).then((response) => {
    plantDetailsResponse = response;

    cy.log("Plant details response: " + JSON.stringify(response.body));
  });
});

Then("the plant details API should return status 200", () => {
  expect(plantDetailsResponse.status).to.equal(200);
});

Then("the response should contain the correct ApiLookupPlant details", () => {
  const plant = plantDetailsResponse.body.data;

  expect(plant.id).to.equal(apiLookupPlantId);
  expect(plant.name).to.equal("Aloe Vera");
  expect(plant.price).to.equal(12.50);
  expect(plant.quantity).to.equal(10);
});

// TC_S2_API-29: Admin plant list without authentication

let unauthorizedPlantListResponse;

When("an unauthenticated user requests the admin plant list", () => {
  cy.api(
    "GET",
    "/api/admin/plants",
    null,
    null
  ).then((response) => {
    unauthorizedPlantListResponse = response;

    cy.log(
      "Unauthorized plant list response: " +
      JSON.stringify(response.body)
    );
  });
});

Then("the admin plant list API should return status 401", () => {
  expect(unauthorizedPlantListResponse.status).to.equal(401);
});

Then("the response should not contain protected plant records", () => {
  expect(unauthorizedPlantListResponse.body).not.to.have.property("data");
});