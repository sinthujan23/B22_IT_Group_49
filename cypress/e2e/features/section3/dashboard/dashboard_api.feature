@API @Dashboard @225063F
Feature: Admin Dashboard - API (SRS 6.2)
  Automated test case TC_S3_API_015 (tester 225063F),
  from IS4600_Task3_Section3_TestCases_v0.6.
  The manual test used a fixed data set (1 main + 2 sub-categories, 3 plants, ...). Other tests change the
  data, so the automated test checks step 2 of the case: every count equals the total from the list APIs.

  Background:
    Given an Admin token has been obtained

  @TC_S3_API_015
  Scenario: TC_S3_API_015 - Dashboard summary counts are correct
    When the Admin sends "GET" to "/api/admin/dashboard/summary"
    Then the response status is 200
    And the response message is "Dashboard summary retrieved successfully"
    And the dashboard summary matches the totals from the list APIs
