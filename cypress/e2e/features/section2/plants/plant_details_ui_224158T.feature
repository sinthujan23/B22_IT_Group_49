@section2 @UI @PlantDetails @224158T
Feature: Plant Details - UI (SRS 7.4)
  Automated test cases PLT-UI-14 and PLT-UI-15 (tester 224158T),
  from TestCaseDocument_Plant_Section2_v0.1.

  Background:
    Given an Admin token has been obtained
    And the visitor is a Guest

  @PLT-UI-14
  Scenario: PLT-UI-14 - Plant details page
    Given the sub-category "Succulents" exists under "Indoor"
    And the plant "Aloe Vera" exists in "Succulents" with price 8.00 and quantity 3
    When the Guest opens the Plant Catalog
    And the Guest searches the catalog for "Aloe Vera"
    And the Guest clicks the plant name "Aloe Vera"
    Then the Plant Details page of "Aloe Vera" opens
    And the details show category "Indoor > Succulents" and price "8.00"
    And the details show the orange badge "Only 3 left" and an enabled Buy button
    When the Guest clicks Back to Catalog
    Then the Guest is on the Plant Catalog

  @PLT-UI-15
  Scenario: PLT-UI-15 - Plant details not found
    Given no plant with ID 99999 exists
    When the Guest opens the details page of plant ID 99999
    Then the page shows "Plant not found" and no plant details
