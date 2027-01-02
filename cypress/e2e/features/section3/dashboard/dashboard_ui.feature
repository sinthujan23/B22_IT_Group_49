@UI @Dashboard @225063F
Feature: Admin Dashboard - UI navigation (SRS 6.2)
  Automated test case TC_S3_UI_015 (tester 225063F),
  from IS4600_Task3_Section3_TestCases_v0.6.

  Background:
    Given the Admin is logged in to the Admin App

  @TC_S3_UI_015
  Scenario: TC_S3_UI_015 - Navigation menu highlights the active page
    When the Admin opens the Dashboard
    Then only "Dashboard" is highlighted in the navigation menu
    When the Admin clicks "Categories" in the navigation menu
    Then the "/admin/categories" page opens
    And only "Categories" is highlighted in the navigation menu
    When the Admin clicks "Users" in the navigation menu
    Then the "/admin/users" page opens
    And only "Users" is highlighted in the navigation menu
