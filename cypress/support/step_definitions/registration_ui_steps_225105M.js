// Registration UI steps added for the test cases of 225105M.
import { Then } from "@badeball/cypress-cucumber-preprocessor";

// Registration form fields (label in the feature file -> data-testid of the message below the field).
const ERRORS = {
  "Full Name": "register-full-name-error",
  Email: "register-email-error",
  Username: "register-username-error",
  Password: "register-password-error",
  "Confirm Password": "register-confirm-password-error",
};

Then("only the {string} field shows an error", (label) => {
  expect(ERRORS, "known registration field").to.have.property(label);
  Object.entries(ERRORS)
    .filter(([other]) => other !== label)
    .forEach(([other, testId]) => {
      cy.get(`[data-testid="${testId}"]`).should(($e) => expect($e.text().trim(), `error below ${other}`).to.eq(""));
    });
});
