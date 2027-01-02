@UI @Users @225063F
Feature: User Management - UI (SRS 6.6)
  Automated test cases TC_S3_UI_005 and TC_S3_UI_014 (tester 225063F),
  from IS4600_Task3_Section3_TestCases_v0.6.
  Both open the list with ?size=100 (the page keeps it in the URL when sorting), so the users checked
  are still listed when other tests have added more users than the default 10 per page.

  Background:
    Given the Admin is logged in to the Admin App

  @TC_S3_UI_005
  Scenario: TC_S3_UI_005 - Sort users by Username
    Given the clients "kamal_01", "ruwan_01" and "user" exist
    When the Admin opens the Users page with 100 rows per page
    And the Admin clicks the Username column header
    Then the Username header shows the ascending sort arrow
    And the users are listed in the order "kamal_01", "ruwan_01", "user"
    And the admin account is not listed
    When the Admin clicks the Username column header
    Then the Username header shows the descending sort arrow
    And the users are listed in the order "user", "ruwan_01", "kamal_01"
    And the admin account is not listed

  @TC_S3_UI_014
  Scenario: TC_S3_UI_014 - Deactivate an active client user from User Management
    Given the client "ruwan_01" exists and is Active
    When the Admin opens the Users page with 100 rows per page
    And the Admin clicks Deactivate on the "ruwan_01" row
    Then a dialog titled "Deactivate user" shows "Are you sure you want to deactivate ruwan_01?"
    And the dialog has "Cancel" and "Deactivate" buttons
    When the Admin clicks "Deactivate" in the dialog
    Then the message "User deactivated successfully." is shown
    And the status of "ruwan_01" is "Inactive" shown in grey
    And the action for "ruwan_01" is "Activate"
    And the admin account is not listed
