@section2 @UI @PlantCatalog @224158T
Feature: Plant Catalog - UI (SRS 7.3)
  Automated test cases PLT-UI-11 to PLT-UI-13 (tester 224158T),
  from TestCaseDocument_Plant_Section2_v0.1.

  Background:
    Given an Admin token has been obtained
    And the sub-category "Succulents" exists under "Indoor"
    And the visitor is a Guest

  # Fails on the Task 3 release because of BUG-001 (checked last, so the other checks still run).
  @PLT-UI-11 @S2-BUG-001 @paging
  Scenario: PLT-UI-11 - Catalog stock badges
    Given exactly 13 plants exist in the sub-category "PagingTest" of "QA Paging"
    And the plant "Cereus" exists in "Succulents" with price 14.00 and quantity 0
    And the plant "Aloe Vera" exists in "Succulents" with price 8.00 and quantity 3
    And the plant "Snake Plant" exists in "Succulents" with price 12.50 and quantity 25
    When the Guest opens the Plant Catalog
    And the Guest filters the catalog by category "PagingTest"
    Then the catalog shows 12 plants
    When the Guest goes to page 2 of the catalog
    Then the catalog shows 1 plant
    When the Guest opens the Plant Catalog
    Then "Aloe Vera" shows the orange badge "Only 3 left" and the Buy button is enabled
    And "Snake Plant" shows the green badge "In Stock" and the Buy button is enabled
    And "Cereus" shows the red badge "Out of Stock" and the Buy button is disabled

  @PLT-UI-12
  Scenario: PLT-UI-12 - Guest clicks Buy
    Given the plant "Snake Plant" exists in "Succulents" with price 12.50 and quantity 25
    And the client "user" exists and is Active
    When the Guest opens the Plant Catalog
    And the Guest searches the catalog for "Snake Plant"
    And the Guest clicks Buy on "Snake Plant"
    Then the Guest is sent to the Client login page
    When the Guest logs in as "user" with password "User@123"
    Then the Client is on the Buy Plant page of "Snake Plant"

  @PLT-UI-13
  Scenario: PLT-UI-13 - Catalog category filter and search
    Given the sub-category "Ferns" exists under "Indoor"
    And the plant "Aloe Vera" exists in "Succulents" with price 8.00 and quantity 3
    And the plant "Boston Fern" exists in "Ferns" with price 18.00 and quantity 9
    When the Guest opens the Plant Catalog
    And the Guest filters the catalog by category "Indoor"
    Then every plant in the catalog belongs to "Indoor"
    And the catalog lists "Aloe Vera" from "Indoor > Succulents"
    And the catalog lists "Boston Fern" from "Indoor > Ferns"
    When the Guest searches the catalog for "qqq999"
    Then the catalog is empty and "No plants found" is displayed
