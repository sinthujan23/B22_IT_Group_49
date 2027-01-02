@section2 @API @224158T
Feature: Plant Catalog and Plant Details - API (SRS 7.3, 7.4)
  Automated test cases PLT-API-07 and PLT-API-14 (tester 224158T),
  from TestCaseDocument_Plant_Section2_v0.1.
  {Name} is replaced with the ID of that plant.

  Background:
    Given an Admin token has been obtained
    And the sub-category "Succulents" exists under "Indoor"
    And the plant "Snake Plant" exists in "Succulents" with price 12.50 and quantity 10

  @PLT-API-07 @PlantCatalog
  Scenario: PLT-API-07 - Public catalog sorted by price descending
    Given the plant "Jade Plant" exists in "Succulents" with price 15.50 and quantity 8
    And the plant "Aloe Vera" exists in "Succulents" with price 8.00 and quantity 3
    When a Guest sends "GET" to "/api/client/public/plants?sortBy=price&sortDir=desc"
    Then the response status is 200
    And the response message is "Plants retrieved successfully"
    And at most 12 plants are returned, highest price first

  @PLT-API-14 @PlantDetails
  Scenario: PLT-API-14 - Exact stock is hidden when quantity is 5 or more
    When a Guest sends "GET" to "/api/client/public/plants/{Snake Plant}"
    Then the response status is 200
    And the response data matches:
      """
      {"name":"Snake Plant","categoryPath":"Indoor > Succulents","stockStatus":"IN_STOCK","stockLabel":"In Stock"}
      """
    And the response data does not reveal "availableQuantity"
