@API @Registration @225105M
Feature: Client Registration - API (SRS 7.2)
  Automated test cases TC_S3_API_019-022 (tester 225105M),
  from IS4600_Task3_Section3_TestCases_v0.6.
  Test accounts are removed before each scenario so the scenarios can be run again.

  Background:
    Given an Admin token has been obtained

  @TC_S3_API_019
  Scenario: TC_S3_API_019 - Register with username containing an invalid character
    Given the username "sunil-225105" and email "sunil225105@example.com" are not registered
    When a Guest sends "POST" to "/api/client/public/auth/register" with body:
      """
      {"fullName":"Sunil Jayasinghe","email":"sunil225105@example.com","username":"sunil-225105","password":"Sunil@2251","confirmPassword":"Sunil@2251"}
      """
    Then the response status is 400
    And the response body is:
      """
      {"success":false,"message":"Validation failed","errors":{"username":"Username can only contain letters, numbers and underscores"}}
      """
    When the Admin sends "GET" to "/api/admin/users?search=sunil225105@example.com"
    Then the response status is 200
    And the response list has 0 elements

  @TC_S3_API_020
  Scenario: TC_S3_API_020 - Register with email longer than 100 characters
    Given the username "dila_225105" is not registered
    When a Guest sends "POST" to "/api/client/public/auth/register" with body:
      """
      {"fullName":"Dila Perera","email":"dila225105@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.com","username":"dila_225105","password":"Dila@22510","confirmPassword":"Dila@22510"}
      """
    Then the response status is 400
    And the response body is:
      """
      {"success":false,"message":"Validation failed","errors":{"email":"Email must not exceed 100 characters"}}
      """
    When the Admin sends "GET" to "/api/admin/users?search=dila_225105"
    Then the response status is 200
    And the response list has 0 elements

  @TC_S3_API_021
  Scenario: TC_S3_API_021 - Register with an existing email in different letter case
    Given the client "user" exists and is Active
    And the username "tharu_225105" is not registered
    When a Guest sends "POST" to "/api/client/public/auth/register" with body:
      """
      {"fullName":"Tharu Silva","email":"USER@QATRAINING.LOCAL","username":"tharu_225105","password":"Tharu@2251","confirmPassword":"Tharu@2251"}
      """
    Then the response status is 409
    And the response body is:
      """
      {"success":false,"message":"Validation failed","errors":{"email":"Email is already registered"}}
      """
    When the Admin sends "GET" to "/api/admin/users?search=tharu_225105"
    Then the response status is 200
    And the response list has 0 elements

  @TC_S3_API_022
  Scenario: TC_S3_API_022 - Register with the username of an inactive account
    Given the client "inact225105" exists and is Inactive
    And the email "inact2.225105@example.com" is not registered
    When a Guest sends "POST" to "/api/client/public/auth/register" with body:
      """
      {"fullName":"New Person","email":"inact2.225105@example.com","username":"inact225105","password":"Newp@22510","confirmPassword":"Newp@22510"}
      """
    Then the response status is 409
    And the response body is:
      """
      {"success":false,"message":"Validation failed","errors":{"username":"Username is already taken"}}
      """
    When the Admin sends "GET" to "/api/admin/users?search=inact2.225105@example.com"
    Then the response status is 200
    And the response list has 0 elements
