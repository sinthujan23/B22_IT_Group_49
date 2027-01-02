@UI @Registration @225105M
Feature: Client Registration - UI (SRS 7.2)
  Automated test cases TC_S3_UI_019-021 (tester 225105M),
  from IS4600_Task3_Section3_TestCases_v0.6.

  @TC_S3_UI_019
  Scenario: TC_S3_UI_019 - Register with all fields empty
    Given the visitor is a Guest
    When the Guest opens the Registration page
    And the Guest clicks Register
    Then the registration is not submitted
    And the error "Full name is required" is shown in red below the "Full Name" field
    And the error "Email is required" is shown in red below the "Email" field
    And the error "Username is required" is shown in red below the "Username" field
    And the error "Password is required" is shown in red below the "Password" field
    And the error "Please confirm your password" is shown in red below the "Confirm Password" field

  @TC_S3_UI_020
  Scenario: TC_S3_UI_020 - Register with a 7-character password
    Given the username "dilani_225105" and email "dilani225105@example.com" are not registered
    And the visitor is a Guest
    When the Guest opens the Registration page
    And the Guest fills in the registration form:
      | Full Name        | Dilani Raj               |
      | Email            | dilani225105@example.com |
      | Username         | dilani_225105            |
      | Password         | Dila@12                  |
      | Confirm Password | Dila@12                  |
    And the Guest clicks Register
    Then the registration is not submitted
    And the error "Password must be between 8 and 20 characters" is shown in red below the "Password" field
    And only the "Password" field shows an error

  @TC_S3_UI_021
  Scenario: TC_S3_UI_021 - Register with a 3-character username
    Given the email "kavi225105@example.com" is not registered
    And the visitor is a Guest
    When the Guest opens the Registration page
    And the Guest fills in the registration form:
      | Full Name        | Kavi Raj               |
      | Email            | kavi225105@example.com |
      | Username         | kav                    |
      | Password         | Kavi@22510             |
      | Confirm Password | Kavi@22510             |
    And the Guest clicks Register
    Then the registration is not submitted
    And the error "Username must be between 4 and 20 characters" is shown in red below the "Username" field
    And only the "Username" field shows an error
