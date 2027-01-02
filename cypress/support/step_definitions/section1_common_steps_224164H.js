// Section 1 (224164H) - Steps shared by the API and UI features: setup, logins, test data and stock checks.
import { Given, Then } from "@badeball/cypress-cucumber-preprocessor";
import { s1, plant, client, ACCOUNTS } from "../section1/context_224164H";
import { uniqueSuffix, s1Api, s1AdminToken, s1ClientLogin, s1TestSubCategoryId, s1CreatePlant, s1PlantStock, s1ClientPurchases } from "../section1/helpers_224164H";

Given("the QA Training App is running", () => {
  s1Api("GET", "/api/health").then((res) => {
    expect(res.status, "health status").to.eq(200);
    expect(res.body.data.database, "database").to.eq("UP");
  });
});

Given("I am logged in to the Admin API", () => {
  s1AdminToken().then((token) => {
    s1.adminToken = token;
  });
});

Given("Client A is logged in", () => {
  s1ClientLogin(ACCOUNTS.A.username, ACCOUNTS.A.password).then((login) => {
    s1.clients.A = login;
  });
});

Given("Client B is logged in", () => {
  s1ClientLogin(ACCOUNTS.B.username, ACCOUNTS.B.password).then((login) => {
    s1.clients.B = login;
  });
});

Given("a newly registered Client has logged in", () => {
  const username = `auto_${uniqueSuffix()}`.slice(0, 20);
  const password = "Plant@123";
  s1Api("POST", "/api/client/public/auth/register", {
    body: {
      fullName: "Automation Client",
      email: `${username}@example.com`,
      username,
      password,
      confirmPassword: password,
    },
  }).then((res) => {
    expect(res.status, "registration status").to.eq(201);
  });
  s1ClientLogin(username, password).then((login) => {
    s1.clients.new = login;
  });
});

Given("a plant {string} with price {float} and stock {int} exists", (baseName, price, stock) => {
  const subCategory = s1.subCategoryId
    ? cy.wrap(s1.subCategoryId, { log: false })
    : s1TestSubCategoryId(s1.adminToken);
  subCategory.then((subId) => {
    s1.subCategoryId = subId;
    s1CreatePlant(s1.adminToken, subId, baseName, price, stock).then((created) => {
      s1.plants[baseName] = created;
    });
  });
});

Given("Client {word} has bought {int} of {string}", (key, quantity, baseName) => {
  s1Api("POST", "/api/client/purchases", {
    token: client(key).token,
    body: { plantId: plant(baseName).id, quantity },
  }).then((res) => {
    expect(res.status, `purchase of ${baseName}`).to.eq(201);
    s1.purchases[baseName] = res.body.data;
  });
});

Given("the Admin sells {int} of {string}", (quantity, baseName) => {
  s1Api("POST", "/api/admin/sales", {
    token: s1.adminToken,
    body: { plantId: plant(baseName).id, quantity },
  }).then((res) => {
    expect(res.status, `Admin sale of ${baseName}`).to.eq(201);
  });
});

Given("the Admin changes the price of {string} to {float}", (baseName, newPrice) => {
  const p = plant(baseName);
  s1PlantStock(s1.adminToken, p.id).then((quantity) => {
    s1Api("PUT", `/api/admin/plants/${p.id}`, {
      token: s1.adminToken,
      body: { name: p.name, categoryId: s1.subCategoryId, price: newPrice, quantity },
    }).then((res) => {
      expect(res.status, "update plant").to.eq(200);
      expect(res.body.message).to.eq("Plant updated successfully");
    });
  });
});

Then("the stock of {string} is {int}", (baseName, expected) => {
  s1PlantStock(s1.adminToken, plant(baseName).id).then((quantity) => {
    expect(quantity, `stock of ${plant(baseName).name}`).to.eq(expected);
  });
});

Then("Client A's purchases do not include {string}", (baseName) => {
  s1ClientPurchases(client("A").token).then((purchases) => {
    const ids = purchases.map((p) => p.plantId);
    expect(ids, `Client A's purchases include ${plant(baseName).name}`).not.to.include(plant(baseName).id);
  });
});
