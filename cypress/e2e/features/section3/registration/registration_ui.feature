@UI @Registration @225063F
Feature: Client Registration - UI (SRS 7.2)
  Automated test cases TC_S3_UI_004 and TC_S3_UI_007-010 (tester 225063F),
  from IS4600_Task3_Section3_TestCases_v0.6.

  Background:
    Given an Admin token has been obtained

  @TC_S3_UI_004
  Scenario: TC_S3_UI_004 - Register with a 1-character full name
    Given the visitor is a Guest
    And the username "kumar_01" and email "kumar01@test.com" are not registered
    When the Guest opens the Registration page
    And the Guest fills in the registration form:
      | Full Name        | K                |
      | Email            | kumar01@test.com |
      | Username         | kumar_01         |
      | Password         | Kumar@123        |
      | Confirm Password | Kumar@123        |
    And the Guest clicks Register
    Then the registration is not submitted
    And the error "Full name must be between 2 and 50 characters" is shown in red below the "Full Name" field

  @TC_S3_UI_007
  Scenario: TC_S3_UI_007 - Register new Client with valid data
    Given the visitor is a Guest
    And the username "ruwan_01" and email "ruwan01@test.com" are not registered
    When the Guest opens the Registration page
    And the Guest fills in the registration form:
      | Full Name        | Ruwan Fernando   |
      | Email            | ruwan01@test.com |
      | Username         | ruwan_01         |
      | Password         | Ruwan@123        |
      | Confirm Password | Ruwan@123        |
    And the Guest clicks Register
    Then the Guest is redirected to the Client login page
    And the message "Registration successful. Please log in." is shown at the top of the login card
    And the Guest is not logged in and the header shows Login and Register

  @TC_S3_UI_008
  Scenario: TC_S3_UI_008 - Register with mismatched Confirm Password
    Given the visitor is a Guest
    And the username "saman_01" and email "saman01@test.com" are not registered
    When the Guest opens the Registration page
    And the Guest fills in the registration form:
      | Full Name        | Saman Kumara     |
      | Email            | saman01@test.com |
      | Username         | saman_01         |
      | Password         | Saman@123        |
      | Confirm Password | Saman@124        |
    And the Guest clicks Register
    Then the registration is not submitted
    And the error "Passwords do not match" is shown in red below the "Confirm Password" field
    And both password fields mask the input

  @TC_S3_UI_009
  Scenario: TC_S3_UI_009 - Register with invalid email (1-letter TLD)
    Given the visitor is a Guest
    When the Guest opens the Registration page
    And the Guest fills in the registration form:
      | Full Name        | Amal Jay    |
      | Email            | amal@mail.c |
      | Username         | amal_01     |
      | Password         | Amal@1234   |
      | Confirm Password | Amal@1234   |
    And the Guest clicks Register
    Then the registration is not submitted
    And the error "Please enter a valid email address" is shown in red below the "Email" field

  @TC_S3_UI_010
  Scenario: TC_S3_UI_010 - Logged-in Client cannot access Registration page
    Given the Client "user" is logged in to the Client App with password "User@123"
    When the Client opens "/client/register" directly
    Then the Client is redirected to the Plant Catalog
    And the registration form is not displayed
