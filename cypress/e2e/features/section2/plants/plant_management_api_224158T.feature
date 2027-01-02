@section2 @API @PlantManagement @224158T
Feature: Plant Management - API (SRS 6.4)
  Automated test cases PLT-API-01 to 06, 08 to 13 and 15 (tester 224158T),
  from TestCaseDocument_Plant_Section2_v0.1.
  {Name} is replaced with the ID of that category or plant.

  Background:
    Given an Admin token has been obtained
    And the sub-category "Succulents" exists under "Indoor"

  @PLT-API-01
  Scenario: PLT-API-01 - 3 decimal places in price
    Given no plant named "Barrel Cactus" exists
    When the Admin sends "POST" to "/api/admin/plants" with body:
      """
      {"name":"Barrel Cactus","categoryId":"{Succulents}","price":12.505,"quantity":4}
      """
    Then the response status is 400
    And the response message is "Validation failed"
    And the validation error for "price" is "Price can have at most 2 decimal places"
    And the plant "Barrel Cactus" is not saved

  @PLT-API-02
  Scenario: PLT-API-02 - Price 10.500 (trailing zeros are accepted)
    Given no plant named "Pencil Cactus" exists
    When the Admin sends "POST" to "/api/admin/plants" with this exact JSON:
      """
      {"name":"Pencil Cactus","categoryId":"{Succulents}","price":10.500,"quantity":5}
      """
    Then the response status is 201
    And the response message is "Plant created successfully"
    And the response data matches:
      """
      {"name":"Pencil Cactus","categoryId":"{Succulents}","price":10.50,"quantity":5,"lowStock":false}
      """

  @PLT-API-03
  Scenario: PLT-API-03 - Price is text
    Given no plant named "Rope Plant" exists
    When the Admin sends "POST" to "/api/admin/plants" with body:
      """
      {"name":"Rope Plant","categoryId":"{Succulents}","price":"abc","quantity":5}
      """
    Then the response status is 400
    And the response message is "Validation failed"
    And the validation error for "price" is "Price must be a number"
    And the plant "Rope Plant" is not saved

  @PLT-API-04
  Scenario: PLT-API-04 - Name too long (26 characters)
    When the Admin sends "POST" to "/api/admin/plants" with body:
      """
      {"name":"Abcdefghijklmnopqrstuvwxyz","categoryId":"{Succulents}","price":10,"quantity":1}
      """
    Then the response status is 400
    And the response message is "Validation failed"
    And the validation error for "name" is "Plant name must be between 3 and 25 characters"
    And the plant "Abcdefghijklmnopqrstuvwxyz" is not saved

  @PLT-API-05
  Scenario: PLT-API-05 - Main category
    Given no plant named "Rubber Tree" exists
    When the Admin sends "POST" to "/api/admin/plants" with body:
      """
      {"name":"Rubber Tree","categoryId":"{Indoor}","price":30,"quantity":4}
      """
    Then the response status is 400
    And the response message is "Validation failed"
    And the validation error for "categoryId" is "Category must be a sub-category"
    And the plant "Rubber Tree" is not saved

  @PLT-API-06
  Scenario: PLT-API-06 - Rename to an existing name
    Given the plant "Snake Plant" exists in "Succulents" with price 12.50 and quantity 10
    And the plant "Aloe Vera" exists in "Succulents" with price 8.00 and quantity 3
    When the Admin sends "PUT" to "/api/admin/plants/{Aloe Vera}" with body:
      """
      {"name":"snake plant","categoryId":"{Succulents}","price":8,"quantity":3}
      """
    Then the response status is 409
    And the validation error for "name" is "Plant name already exists"
    When the Admin sends "GET" to "/api/admin/plants/{Aloe Vera}"
    Then the response data matches:
      """
      {"name":"Aloe Vera"}
      """

  @PLT-API-08
  Scenario: PLT-API-08 - Client token is forbidden
    Given no plant named "Fern Test" exists
    And the client "user" exists and is Active
    And a Client token has been obtained for "user" with password "User@123"
    When the Client sends "POST" to "/api/admin/plants" with body:
      """
      {"name":"Fern Test","categoryId":"{Succulents}","price":5,"quantity":5}
      """
    Then the response status is 403
    And the response message is "You do not have permission to access this resource"
    And the plant "Fern Test" is not saved

  @PLT-API-09
  Scenario: PLT-API-09 - No token
    Given no plant named "Fern Test" exists
    When a Guest sends "POST" to "/api/admin/plants" with body:
      """
      {"name":"Fern Test","categoryId":"{Succulents}","price":5,"quantity":5}
      """
    Then the response status is 401
    And the response message is "Authentication required"
    And the plant "Fern Test" is not saved

  @PLT-API-10
  Scenario: PLT-API-10 - Invalid sortBy
    When the Admin sends "GET" to "/api/admin/plants?sortBy=color"
    Then the response status is 400
    And the response message starts with "Invalid sortBy value. Allowed:" and lists "name, price, quantity"

  @PLT-API-11
  Scenario: PLT-API-11 - Main category filter with search
    Given the plant "Aloe Vera" exists in "Succulents" with price 8.00 and quantity 3
    When the Admin sends "GET" to "/api/admin/plants?categoryId={Indoor}&search=ALOE"
    Then the response status is 200
    And only the plant "Aloe Vera" is returned

  @PLT-API-12
  Scenario: PLT-API-12 - Update a plant that does not exist
    Given no plant with ID 99999 exists
    When the Admin sends "PUT" to "/api/admin/plants/99999" with body:
      """
      {"name":"Ghost Plant","categoryId":"{Succulents}","price":11,"quantity":4}
      """
    Then the response status is 404
    And the response message is "Plant not found"

  @PLT-API-13
  Scenario: PLT-API-13 - Delete a plant with sales
    Given the plant "Jade Plant" exists in "Succulents" with price 15.50 and quantity 8
    And the plant "Jade Plant" has a sale
    When the Admin sends "DELETE" to "/api/admin/plants/{Jade Plant}"
    Then the response status is 409
    And the response message is "Plant cannot be deleted because it has sales records."
    And the plant "Jade Plant" is still saved

  @PLT-API-15
  Scenario: PLT-API-15 - Get a plant that does not exist
    Given no plant with ID 99999 exists
    When the Admin sends "GET" to "/api/admin/plants/99999"
    Then the response status is 404
    And the response message is "Plant not found"
