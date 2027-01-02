@API @Categories @225105M
Feature: Category Management - API (SRS 6.3)
  Automated test cases TC_S3_API_017 and TC_S3_API_027-030 (tester 225105M),
  from IS4600_Task3_Section3_TestCases_v0.6.

  Background:
    Given an Admin token has been obtained

  @TC_S3_API_017
  Scenario: TC_S3_API_017 - Create a sub-category under another sub-category
    Given the sub-category "Succulent" exists under "Balcony"
    And no category named "Cacti" exists
    When the Admin sends "POST" to "/api/admin/categories" with body:
      """
      {"name":"Cacti","parentId":{Succulent}}
      """
    Then the response status is 400
    And the response body is:
      """
      {"success":false,"message":"Validation failed","errors":{"parentId":"Parent category must be a main category"}}
      """
    And the category "Cacti" is not listed when searching categories

  @TC_S3_API_027
  Scenario: TC_S3_API_027 - Same category name allowed under different parents
    Given the sub-category "Herbs" exists under "Garden"
    And the main category "Balcony" exists
    And no sub-category "Herbs" exists under "Balcony"
    When the Admin sends "POST" to "/api/admin/categories" with body:
      """
      {"name":"Herbs","parentId":{Balcony}}
      """
    Then the response status is 201
    And the response message is "Category created successfully"
    And the response data has a numeric "id"
    And the response data matches:
      """
      {"name":"Herbs","parentId":{Balcony},"parentName":"Balcony"}
      """
    And the category "Herbs" is listed under both "Garden" and "Balcony"

  @TC_S3_API_028
  Scenario: TC_S3_API_028 - Edit a category to be its own parent
    Given the main category "Garden" exists
    When the Admin sends "PUT" to "/api/admin/categories/{Garden}" with body:
      """
      {"name":"Garden","parentId":{Garden}}
      """
    Then the response status is 400
    And the response body is:
      """
      {"success":false,"message":"Validation failed","errors":{"parentId":"A category cannot be its own parent"}}
      """
    And the category "Garden" is still a main category

  @TC_S3_API_029
  Scenario: TC_S3_API_029 - Move a main category that has sub-categories under another category
    Given the sub-category "Herbs" exists under "Garden"
    And the main category "Balcony" exists
    When the Admin sends "PUT" to "/api/admin/categories/{Garden}" with body:
      """
      {"name":"Garden","parentId":{Balcony}}
      """
    Then the response status is 400
    And the response body is:
      """
      {"success":false,"message":"Validation failed","errors":{"parentId":"A category with sub-categories cannot be moved under another category"}}
      """
    And the category "Garden" is still a main category
    And the category "Herbs" is still under "Garden"

  @TC_S3_API_030
  Scenario: TC_S3_API_030 - Delete a sub-category that has 2 plants
    Given the sub-category "Succulent" exists under "Balcony"
    And the sub-category "Succulent" has exactly 2 plants "Aloe Vera" and "Jade Plant"
    When the Admin sends "DELETE" to "/api/admin/categories/{Succulent}"
    Then the response status is 409
    And the response body is:
      """
      {"success":false,"message":"Category cannot be deleted because it has 2 plants."}
      """
    When the Admin sends "GET" to "/api/admin/categories/{Succulent}"
    Then the response status is 200
    And the response message is "Category retrieved successfully"
    And the response data matches:
      """
      {"name":"Succulent","parentId":{Balcony}}
      """
