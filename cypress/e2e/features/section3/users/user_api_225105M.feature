@API @Users @225105M
Feature: User Management - API (SRS 6.6)
  Automated test cases TC_S3_API_016 and TC_S3_API_023-026 (tester 225105M),
  from IS4600_Task3_Section3_TestCases_v0.6.
  TC_S3_API_026 fails on purpose: a newly registered Client cannot log in (BUG-03).

  Background:
    Given an Admin token has been obtained

  @TC_S3_API_016
  Scenario: TC_S3_API_016 - Deactivate a Client who is already inactive
    Given the client "inact225105" exists and is Inactive
    When the Admin sends "PATCH" to "/api/admin/users/{inact225105}/deactivate"
    Then the response status is 409
    And the response body is:
      """
      {"success":false,"message":"User is already inactive"}
      """
    When the Admin sends "GET" to "/api/admin/users?search=inact225105"
    Then the response status is 200
    And the response list has 1 element
    And the first listed item matches:
      """
      {"username":"inact225105","status":"INACTIVE"}
      """

  @TC_S3_API_023
  Scenario: TC_S3_API_023 - Activate an inactive Client via the Users API
    Given the client "react225105" exists and is Inactive
    When the Admin sends "PATCH" to "/api/admin/users/{react225105}/activate"
    Then the response status is 200
    And the response message is "User activated successfully."
    And the response data matches:
      """
      {"username":"react225105","role":"CLIENT","status":"ACTIVE"}
      """
    When the Admin sends "GET" to "/api/admin/users?search=react225105"
    Then the response status is 200
    And the response list has 1 element
    And the first listed item matches:
      """
      {"username":"react225105","status":"ACTIVE"}
      """

  @TC_S3_API_024
  Scenario: TC_S3_API_024 - Activate a Client who is already active
    Given the client "user" exists and is Active
    When the Admin sends "PATCH" to "/api/admin/users/{user}/activate"
    Then the response status is 409
    And the response body is:
      """
      {"success":false,"message":"User is already active"}
      """
    When the Admin sends "GET" to "/api/admin/users?search=user@qatraining.local"
    Then the response status is 200
    And the response list has 1 element
    And the first listed item matches:
      """
      {"username":"user","status":"ACTIVE"}
      """

  @TC_S3_API_025
  Scenario: TC_S3_API_025 - Deactivate the Admin account is answered with User not found
    Given the id of the Admin account is taken from the token response
    When the Admin sends "PATCH" to "/api/admin/users/{admin}/deactivate"
    Then the response status is 404
    And the response body is:
      """
      {"success":false,"message":"User not found"}
      """
    When the Admin sends "GET" to "/api/admin/dashboard/summary"
    Then the response status is 200

  @TC_S3_API_026 @BUG-03
  Scenario: TC_S3_API_026 - Token issued before deactivation stays invalid after reactivation
    Given the client "tokn225105" with password "Tokn@22510" is registered and Active
    And a Client token has been obtained for "tokn225105" with password "Tokn@22510"
    When the Admin sends "PATCH" to "/api/admin/users/{tokn225105}/deactivate"
    Then the response status is 200
    And the response message is "User deactivated successfully."
    When the Admin sends "PATCH" to "/api/admin/users/{tokn225105}/activate"
    Then the response status is 200
    And the response message is "User activated successfully."
    When the Client sends "GET" to "/api/client/me" with its old token
    Then the response status is 401
    And the response body is:
      """
      {"success":false,"message":"Invalid or expired token"}
      """
    When the Client gets a new token for "tokn225105" with password "Tokn@22510"
    And the Client sends "GET" to "/api/client/me" with the new token
    Then the response status is 200
    And the response message is "Account details retrieved successfully"
    And the response data matches:
      """
      {"username":"tokn225105"}
      """
