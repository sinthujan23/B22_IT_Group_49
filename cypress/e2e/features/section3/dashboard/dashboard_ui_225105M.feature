@UI @Dashboard @225105M
Feature: Admin Dashboard - UI counts (SRS 6.2)
  Automated test case TC_S3_UI_030 (tester 225105M),
  from IS4600_Task3_Section3_TestCases_v0.6.
  The manual test used a fixed data set. Other tests change the data, so the automated test sets up the
  plants it needs (quantities 0, 3, 5 and 20, and one Admin sale) and then compares every Dashboard value
  with the list pages, opened with ?size=100 so each list fits on one page.
  It fails on purpose: the Plants page shows the "Low" badge for quantity 5 as well, so the number of
  "Low" badges is higher than the Dashboard's Low stock count (EXTRA-02, given to the group separately).

  Background:
    Given the Admin is logged in to the Admin App

  @TC_S3_UI_030 @EXTRA-02
  Scenario: TC_S3_UI_030 - Dashboard counts match the list pages
    Given the sub-category "DashStock" exists under "Balcony"
    And the plant "Stock Zero" in "DashStock" has quantity 0
    And the plant "Stock Three" in "DashStock" has quantity 3
    And the plant "Stock Five" in "DashStock" has quantity 5
    And the plant "Stock Twenty" in "DashStock" has quantity 20
    And at least one Admin sale of "Stock Twenty" exists
    And the client "user" exists and is Active
    And the client "inact225105" exists and is Inactive
    When the Admin opens the Dashboard
    And the Admin notes every Dashboard value
    And the Admin counts the rows on the Categories, Plants, Sales and Users pages
    Then the Dashboard revenue is shown with two decimal places
    And every Dashboard value matches its list page
