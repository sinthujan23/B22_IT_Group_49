@API @Categories @225063F
Feature: Category Management - API (SRS 6.3)
  Automated test cases TC_S3_API_001-003 and TC_S3_API_010-013 (tester 225063F),
  from IS4600_Task3_Section3_TestCases_v0.6.

  Background:
    Given an Admin token has been obtained

  @TC_S3_API_001
  Scenario: TC_S3_API_001 - Rename a main category
    Given the main category "Tropical" exists
    And no category named "Jungle" exists
    When the Admin sends "PUT" to "/api/admin/categories/{Tropical}" with body:
      """
      {"name":"Jungle","parentId":null}
      """
    Then the response status is 200
    And the response message is "Category updated successfully"
    And the response data matches:
      """
      {"id":"{Tropical}","name":"Jungle","parentId":null,"parentName":null}
      """
    When the Admin sends "GET" to "/api/admin/categories/{Tropical}"
    Then the response status is 200
    And the response data matches:
      """
      {"name":"Jungle"}
      """

  @TC_S3_API_002
  Scenario: TC_S3_API_002 - Create a category with a parent that does not exist
    Given no category with ID 99999 exists
    And no category named "Orchids" exists
    When the Admin sends "POST" to "/api/admin/categories" with body:
      """
      {"name":"Orchids","parentId":99999}
      """
    Then the response status is 400
    And the response body is:
      """
      {"success": false, "message": "Validation failed", "errors": {"parentId": "Parent category not found"}}
      """
    And the category "Orchids" is not listed when searching categories

  @TC_S3_API_003
  Scenario: TC_S3_API_003 - Delete a sub-category that has 1 plant
    Given the sub-category "Cactus" exists under "Desert"
    And the sub-category "Cactus" has exactly 1 plant "Golden Barrel"
    When the Admin sends "DELETE" to "/api/admin/categories/{Cactus}"
    Then the response status is 409
    And the response body is:
      """
      {"success": false, "message": "Category cannot be deleted because it has 1 plant."}
      """
    When the Admin sends "GET" to "/api/admin/categories/{Cactus}"
    Then the response status is 200
    And the response message is "Category retrieved successfully"
    And the response data matches:
      """
      {"id":"{Cactus}","name":"Cactus","parentId":"{Desert}","parentName":"Desert"}
      """

  @TC_S3_API_010
  Scenario: TC_S3_API_010 - Create a main category with valid name
    Given no category named "Indoor" exists
    When the Admin sends "POST" to "/api/admin/categories" with body:
      """
      {"name":"Indoor","parentId":null}
      """
    Then the response status is 201
    And the response message is "Category created successfully"
    And the response data has a numeric "id"
    And the response data matches:
      """
      {"name":"Indoor","parentId":null,"parentName":null}
      """

  @TC_S3_API_011
  Scenario: TC_S3_API_011 - Create category with name above max length (11 chars)
    When the Admin sends "POST" to "/api/admin/categories" with body:
      """
      {"name":"Flowering12","parentId":null}
      """
    Then the response status is 400
    And the response body is:
      """
      {"success": false, "message": "Validation failed", "errors": {"name": "Category name must be between 3 and 10 characters"}}
      """
    And the category "Flowering12" is not listed when searching categories

  @TC_S3_API_012
  Scenario: TC_S3_API_012 - Create category with Client token is forbidden
    Given a Client token has been obtained for "user" with password "User@123"
    And no category named "Outdoor" exists
    When the Client sends "POST" to "/api/admin/categories" with body:
      """
      {"name":"Outdoor","parentId":null}
      """
    Then the response status is 403
    And the response body is:
      """
      {"success": false, "message": "You do not have permission to access this resource"}
      """
    And the category "Outdoor" is not listed when searching categories

  @TC_S3_API_013
  Scenario: TC_S3_API_013 - Delete main category that has 1 sub-category
    Given no category named "Outdoor" exists
    And the sub-category "Palms" exists under "Outdoor"
    When the Admin sends "DELETE" to "/api/admin/categories/{Outdoor}"
    Then the response status is 409
    And the response body is:
      """
      {"success": false, "message": "Category cannot be deleted because it has 1 sub-category."}
      """
    And the category "Outdoor" is listed when searching categories
