@section2 @Bugs @224158T
Feature: Reported defects - Plants (Bug_Report_Plant_Section2)
  Replays the steps of each bug report and checks the EXPECTED result from the SRS.
  These scenarios fail while the defect is open and pass once it is fixed.
  The API check comes first: it passes, which shows that the defect is in the page and not in the API.

  Background:
    Given the Admin is logged in to the Admin App
    And the sub-category "Succulents" exists under "Indoor"
    And the plant "Cereus" exists in "Succulents" with price 14.00 and quantity 0

  @S2-BUG-001 @PlantCatalog @UI
  Scenario: S2-BUG-001 - Catalog shows plants with stock 0 as "In Stock" with Buy enabled
    When a Guest sends "GET" to "/api/client/public/plants/{Cereus}"
    Then the response status is 200
    And the response data matches:
      """
      {"stockStatus":"OUT_OF_STOCK","stockLabel":"Out of Stock","canBuy":false}
      """
    Given the visitor is a Guest
    When the Guest opens the Plant Catalog
    Then "Cereus" shows the red badge "Out of Stock" and the Buy button is disabled

  @S2-BUG-002 @PlantManagement @UI
  Scenario: S2-BUG-002 - Plants list shows the Low badge for quantity 5
    Given the plant "Echeveria" exists in "Succulents" with price 9.50 and quantity 4
    And the plant "Haworthia" exists in "Succulents" with price 11.00 and quantity 5
    When the Admin sends "GET" to "/api/admin/plants/{Haworthia}"
    Then the response status is 200
    And the response data matches:
      """
      {"quantity":5,"lowStock":false}
      """
    When the Admin opens the Plants page
    Then "Echeveria" with quantity 4 shows the Low badge
    And "Cereus" with quantity 0 shows the Low badge
    And "Haworthia" with quantity 5 does not show the Low badge
