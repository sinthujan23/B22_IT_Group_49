@API @Users @225063F
Feature: User Management - API (SRS 6.6)
  Automated test cases TC_S3_API_004 and TC_S3_API_014 (tester 225063F),
  from IS4600_Task3_Section3_TestCases_v0.6.

  Background:
    Given an Admin token has been obtained

  @TC_S3_API_004
  Scenario: TC_S3_API_004 - List users with page size above the maximum
    When the Admin sends "GET" to "/api/admin/users?size=101"
    Then the response status is 400
    And the response body is:
      """
      {"success":false,"message":"Size must be between 1 and 100"}
      """
    And the response has no data

  @TC_S3_API_014
  Scenario: TC_S3_API_014 - Deactivate client invalidates existing token
    Given the client "user" exists and is Active
    And a Client token has been obtained for "user" with password "User@123"
    When the Admin sends "PATCH" to "/api/admin/users/{user}/deactivate"
    Then the response status is 200
    And the response message is "User deactivated successfully."
    And the response data matches:
      """
      {"username":"user","status":"INACTIVE"}
      """
    When the Client sends "GET" to "/api/client/me" with its old token
    Then the response status is 401
    And the response body is:
      """
      {"success":false,"message":"Your account is inactive. Please contact support."}
      """
