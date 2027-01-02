@UI @Users @225105M
Feature: User Management - UI (SRS 6.6)
  Automated test cases TC_S3_UI_016, 018 and 022-025 (tester 225105M),
  from IS4600_Task3_Section3_TestCases_v0.6.
  TC_S3_UI_022 and TC_S3_UI_025 open the list with ?size=100 (the page keeps its list state in the URL),
  so every test account is on one page.
  Two scenarios fail on purpose because of defects found in Task 3:
  TC_S3_UI_018 - a newly registered Client cannot log in (BUG-03), so the Client session cannot be started;
  TC_S3_UI_023 - Cancel in the "Deactivate user" dialog still deactivates the user (BUG-01).

  Background:
    Given the Admin is logged in to the Admin App

  @TC_S3_UI_016
  Scenario: TC_S3_UI_016 - Search users by part of the email in a different case
    Given the client "user" exists and is Active
    When the Admin opens the Users page
    Then the user search box shows the placeholder "Username or email"
    When the Admin searches users for "QATRAINING.LOCAL" and presses Enter
    Then only the user "user" is listed
    And the admin account is not listed
    When the Admin searches users for "zz225105" and clicks Search
    Then no user rows are shown and "No users found" is displayed
    And the list summary is empty

  @TC_S3_UI_018 @BUG-03
  Scenario: TC_S3_UI_018 - Logged-in Client is logged out when Admin deactivates the account
    Given the client "sess_225105" with password "Sess@22510" is registered and Active
    And the Client "sess_225105" is logged in to the Client App with password "Sess@22510"
    And the Client opens "/client/plants" directly
    When the Admin opens the Users page
    And the Admin searches users for "sess_225105" and clicks Search
    And the Admin clicks Deactivate on the "sess_225105" row
    And the Admin clicks "Deactivate" in the dialog
    Then the message "User deactivated successfully." is shown
    When the Client reloads the "/client/plants" page
    Then the Client is sent to the Client login page
    And the message "Your account is inactive. Please contact support." is shown at the top of the login card

  @TC_S3_UI_022
  Scenario: TC_S3_UI_022 - User Management list columns, badges and actions
    Given the client "user" exists and is Active
    And the client "inact225105" exists and is Inactive
    When the Admin opens the Users page with 100 rows per page
    Then the users table has the columns "Username", "Full Name", "Email", "Registered Date", "Status" and "Action"
    And the users are sorted by Registered Date, newest first
    And every Registered Date shows only the date, in Sri Lanka time
    And every Active user has a green "Active" badge and a "Deactivate" action
    And every Inactive user has a grey "Inactive" badge and an "Activate" action
    And the status of "user" is "Active" shown in green
    And the status of "inact225105" is "Inactive" shown in grey
    And no Edit, Delete or Reset Password option is shown
    And the admin account is not listed

  @TC_S3_UI_023 @BUG-01
  Scenario: TC_S3_UI_023 - Cancel the Deactivate confirmation prompt
    Given the client "user" exists and is Active
    And status change requests are recorded
    When the Admin opens the Users page
    And the Admin searches users for "user@qatraining.local" and clicks Search
    And the Admin clicks Deactivate on the "user" row
    Then a dialog titled "Deactivate user" shows "Are you sure you want to deactivate user?"
    And the dialog has "Cancel" and "Deactivate" buttons
    When the Admin clicks "Cancel" in the dialog
    Then no status change request is sent
    And no message is shown
    And the status of "user" is "Active" shown in green
    And the action for "user" is "Deactivate"
    When the Admin refreshes the page
    Then the status of "user" is "Active" shown in green

  @TC_S3_UI_024
  Scenario: TC_S3_UI_024 - Activate an inactive client from the Users page (no prompt)
    Given the client "inact225105" exists and is Inactive
    And status change requests are recorded
    When the Admin opens the Users page
    And the Admin searches users for "inact225105" and clicks Search
    And the Admin clicks Activate on the "inact225105" row
    Then the user is activated without a confirmation dialog
    And the message "User activated successfully." is shown
    And the status of "inact225105" is "Active" shown in green
    And the action for "inact225105" is "Deactivate"

  @TC_S3_UI_025
  Scenario: TC_S3_UI_025 - Filter users by Inactive status
    Given the client "user" exists and is Active
    And the client "inact225105" exists and is Inactive
    When the Admin opens the Users page with 100 rows per page
    Then the status filter shows "All"
    When the Admin selects "Inactive" in the status filter
    Then only Inactive users are listed
    And the user "user" is not listed
    When the Admin selects "All" in the status filter
    Then both Active and Inactive users are listed
    And the user "user" is listed
    And the user "inact225105" is listed
