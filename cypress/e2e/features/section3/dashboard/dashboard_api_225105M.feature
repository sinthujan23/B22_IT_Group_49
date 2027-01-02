@API @Dashboard @225105M
Feature: Admin Dashboard - API (SRS 6.2)
  Automated test case TC_S3_API_018 (tester 225105M),
  from IS4600_Task3_Section3_TestCases_v0.6.

  @TC_S3_API_018
  Scenario: TC_S3_API_018 - Dashboard summary API without a token
    When a Guest sends "GET" to "/api/admin/dashboard/summary"
    Then the response status is 401
    And the response body is:
      """
      {"success":false,"message":"Authentication required"}
      """
    And the response has no data
