@API @Registration @225063F
Feature: Client Registration - API (SRS 7.2)
  Automated test cases TC_S3_API_005-009 (tester 225063F),
  from IS4600_Task3_Section3_TestCases_v0.6.
  Test accounts are removed before each scenario so the scenarios can be run again.

  Background:
    Given an Admin token has been obtained

  @TC_S3_API_005
  Scenario: TC_S3_API_005 - Register with a 51-character full name
    Given the username "longname_01" and email "longname01@test.com" are not registered
    When a Guest sends "POST" to "/api/client/public/auth/register" with body:
      """
      {"fullName":"AbcdefghijAbcdefghijAbcdefghijAbcdefghijAbcdefghijK","email":"longname01@test.com","username":"longname_01","password":"Longname@1","confirmPassword":"Longname@1"}
      """
    Then the response status is 400
    And the response body is:
      """
      {"success":false,"message":"Validation failed","errors":{"fullName":"Full name must be between 2 and 50 characters"}}
      """
    When the Admin sends "GET" to "/api/admin/users?search=longname_01"
    Then the response status is 200
    And the response list has 0 elements

  @TC_S3_API_006
  Scenario: TC_S3_API_006 - Register a new Client account with valid data
    Given the username "kamal_01" and email "kamal01@test.com" are not registered
    When a Guest sends "POST" to "/api/client/public/auth/register" with body:
      """
      {"fullName":"Kamal Perera","email":"kamal01@test.com","username":"kamal_01","password":"Kamal@123","confirmPassword":"Kamal@123"}
      """
    Then the response status is 201
    And the response message is "Registration successful. Please log in."
    And the response data has a numeric "id"
    And the response data matches:
      """
      {"username":"kamal_01","fullName":"Kamal Perera","email":"kamal01@test.com","role":"CLIENT","status":"ACTIVE"}
      """
    And the response data "registeredAt" is a UTC timestamp
    And the response data does not contain a password
    When the Admin sends "GET" to "/api/admin/users?search=kamal_01"
    Then the response status is 200
    And the response list has 1 element
    And the first listed item matches:
      """
      {"username":"kamal_01","fullName":"Kamal Perera","email":"kamal01@test.com","role":"CLIENT","status":"ACTIVE"}
      """

  @TC_S3_API_007
  Scenario: TC_S3_API_007 - Registration ignores injected Admin role
    Given the username "hacker_01" and email "hacker01@test.com" are not registered
    When a Guest sends "POST" to "/api/client/public/auth/register" with body:
      """
      {"fullName":"Hack User","email":"hacker01@test.com","username":"hacker_01","password":"Hacker@123","confirmPassword":"Hacker@123","role":"ADMIN"}
      """
    Then the response status is 201
    And the response message is "Registration successful. Please log in."
    And the response data matches:
      """
      {"username":"hacker_01","role":"CLIENT"}
      """
    When the Admin sends "GET" to "/api/admin/users?search=hacker_01"
    Then the response status is 200
    And the response list has 1 element
    And the first listed item matches:
      """
      {"username":"hacker_01","role":"CLIENT","status":"ACTIVE"}
      """

  @TC_S3_API_008
  Scenario: TC_S3_API_008 - Register with Admin username (case-insensitive) is rejected
    Given the email "admin2@test.com" is not registered
    When a Guest sends "POST" to "/api/client/public/auth/register" with body:
      """
      {"fullName":"Fake Admin","email":"admin2@test.com","username":"ADMIN","password":"Admin@123","confirmPassword":"Admin@123"}
      """
    Then the response status is 409
    And the response body is:
      """
      {"success":false,"message":"Validation failed","errors":{"username":"Username is already taken"}}
      """
    When the Admin sends "GET" to "/api/admin/users?search=admin2@test.com"
    Then the response list has 0 elements

  @TC_S3_API_009
  Scenario: TC_S3_API_009 - Register with password missing an uppercase letter
    Given the username "nimal_01" and email "nimal01@test.com" are not registered
    When a Guest sends "POST" to "/api/client/public/auth/register" with body:
      """
      {"fullName":"Nimal Silva","email":"nimal01@test.com","username":"nimal_01","password":"password1","confirmPassword":"password1"}
      """
    Then the response status is 400
    And the response body is:
      """
      {"success":false,"message":"Validation failed","errors":{"password":"Password must contain at least one uppercase letter, one lowercase letter and one number"}}
      """
    When the Admin sends "GET" to "/api/admin/users?search=nimal_01"
    Then the response list has 0 elements
