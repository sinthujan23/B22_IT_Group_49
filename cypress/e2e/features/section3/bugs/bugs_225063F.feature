@Bugs @225063F
Feature: Reported defects - Section 3 (225063F)
  Replays the steps of BUG-01 and BUG-02 from IS4600_Task3_Section3_BugReport_225063F_225105M and checks the
  EXPECTED result from SRS v2.2. These scenarios fail while the defect is open and pass once it is fixed.

  Background:
    Given the Admin is logged in to the Admin App

  @BUG-01 @Users @UI
  Scenario: BUG-01 - Cancel in the "Deactivate user" dialog must not deactivate the user (SRS 6.6.2)
    Given the client "ruwan_01" exists and is Active
    And status change requests are recorded
    When the Admin opens the Users page with 100 rows per page
    And the Admin clicks Deactivate on the "ruwan_01" row
    Then a dialog titled "Deactivate user" shows "Are you sure you want to deactivate ruwan_01?"
    When the Admin clicks "Cancel" in the dialog
    Then no status change request is sent
    When the Admin refreshes the page
    Then the status of "ruwan_01" is "Active" shown in green
    And the action for "ruwan_01" is "Deactivate"

  @BUG-02 @Dashboard @UI
  Scenario: BUG-02 - "View users" on the Dashboard opens the Users page (SRS 6.2)
    When the Admin opens the Dashboard
    And the Admin clicks the "View users" link on the Dashboard
    Then the "/admin/users" page opens
    And only "Users" is highlighted in the navigation menu
