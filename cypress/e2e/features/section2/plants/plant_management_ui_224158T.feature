@section2 @UI @PlantManagement @224158T
Feature: Plant Management - UI (SRS 6.4)
  Automated test cases PLT-UI-01 to PLT-UI-10 (tester 224158T),
  from TestCaseDocument_Plant_Section2_v0.1.

  Background:
    Given the Admin is logged in to the Admin App
    And the sub-category "Succulents" exists under "Indoor"

  # The category filter keeps the page counts exact when other plants exist in the database.
  # Currently fails on the Task 3 release at the page 2 check.
  @PLT-UI-01 @paging
  Scenario: PLT-UI-01 - Plant list default view
    Given exactly 12 plants exist in the sub-category "PagingTest" of "QA Paging"
    When the Admin opens the Plants page
    Then the plant list is sorted by Name ascending
    When the Admin filters plants by category "PagingTest"
    Then the plant list shows 10 plants sorted by name A-Z
    And every listed plant shows its category, a price with 2 decimals and a quantity
    When the Admin goes to page 2 of the plant list
    Then the plant list shows 2 plants sorted by name A-Z

  # Fails on the Task 3 release because of BUG-002.
  @PLT-UI-02 @S2-BUG-002
  Scenario: PLT-UI-02 - Low badge
    Given the plant "Echeveria" exists in "Succulents" with price 9.50 and quantity 4
    And the plant "Haworthia" exists in "Succulents" with price 11.00 and quantity 5
    And the plant "Cereus" exists in "Succulents" with price 14.00 and quantity 0
    When the Admin opens the Plants page
    Then "Echeveria" with quantity 4 shows the Low badge
    And "Cereus" with quantity 0 shows the Low badge
    And "Haworthia" with quantity 5 does not show the Low badge

  @PLT-UI-03
  Scenario: PLT-UI-03 - Search plant by name
    Given the plant "Jade Plant" exists in "Succulents" with price 15.50 and quantity 8
    When the Admin opens the Plants page
    And the Admin searches plants for "jAdE"
    Then the plant "Jade Plant" is listed
    When the Admin searches plants for "xyz123"
    Then no plants are listed and "No plants found" is displayed

  @PLT-UI-04
  Scenario: PLT-UI-04 - Delete plant
    Given no plant named "Moon Cactus" exists
    And the plant "Moon Cactus" exists in "Succulents" with price 7.25 and quantity 6
    And the plant "Moon Cactus" has no sales
    When the Admin opens the Plants page
    And the Admin searches plants for "Moon Cactus"
    And the Admin clicks Delete on the plant "Moon Cactus"
    Then a dialog titled "Delete plant" shows 'Are you sure you want to delete the plant "Moon Cactus"?'
    When the Admin clicks "Cancel" in the dialog
    Then the plant "Moon Cactus" is listed
    And the plant "Moon Cactus" is still saved
    When the Admin clicks Delete on the plant "Moon Cactus"
    And the Admin clicks "Delete" in the dialog
    Then the message "Plant deleted successfully" is shown
    And the plant "Moon Cactus" is not listed
    And the plant "Moon Cactus" is not saved

  @PLT-UI-05
  Scenario: PLT-UI-05 - Sort plant list
    Given the plant "Jade Plant" exists in "Succulents" with price 15.50 and quantity 8
    And the plant "Snake Plant" exists in "Succulents" with price 12.50 and quantity 25
    And the plant "Aloe Vera" exists in "Succulents" with price 8.00 and quantity 3
    When the Admin opens the Plants page
    Then the plant list is sorted by Name ascending
    When the Admin clicks the Price column header of the plant list
    Then the plant list is sorted by Price ascending
    When the Admin clicks the Price column header of the plant list
    Then the plant list is sorted by Price descending
    When the Admin clicks the Quantity column header of the plant list
    Then the plant list is sorted by Quantity ascending

  @PLT-UI-06
  Scenario: PLT-UI-06 - Add plant with valid data
    Given no plant named "Zebra Haworthia" exists
    When the Admin opens the Add Plant page
    And the Admin enters the plant details:
      | Name     | " Zebra Haworthia " |
      | Category | Succulents          |
      | Price    | 12.5                |
      | Quantity | 7                   |
    And the Admin saves the plant
    Then the Admin is on the Plants page
    And the message "Plant created successfully" is shown
    And the plant "Zebra Haworthia" is listed with price "12.50" and quantity "7"

  @PLT-UI-07
  Scenario: PLT-UI-07 - Add plant with empty fields
    When the Admin opens the Add Plant page
    And the Admin saves the plant
    Then the error "Plant name is required" is shown in red below the plant Name
    And the error "Category is required" is shown in red below the plant Category
    And the error "Price is required" is shown in red below the plant Price
    And the error "Quantity is required" is shown in red below the plant Quantity
    And the Admin stays on the Add Plant page

  @PLT-UI-08
  Scenario: PLT-UI-08 - Maximum price
    Given no plant named "Golden Barrel" exists
    When the Admin opens the Add Plant page
    And the Admin enters the plant details:
      | Name     | Golden Barrel |
      | Category | Succulents    |
      | Price    | 10000.01      |
      | Quantity | 3             |
    And the Admin saves the plant
    Then the error "Price cannot exceed 10000.00" is shown in red below the plant Price
    And the Admin stays on the Add Plant page
    And the plant "Golden Barrel" is not saved
    When the Admin changes the plant Price to "10000.00"
    And the Admin saves the plant
    Then the Admin is on the Plants page
    And the message "Plant created successfully" is shown
    And the plant "Golden Barrel" is listed with price "10,000.00" and quantity "3"

  @PLT-UI-09
  Scenario: PLT-UI-09 - Duplicate plant name
    Given the plant "Jade Plant" exists in "Succulents" with price 15.50 and quantity 8
    When the Admin opens the Add Plant page
    And the Admin enters the plant details:
      | Name     | JADE PLANT |
      | Category | Succulents |
      | Price    | 9.99       |
      | Quantity | 5          |
    And the Admin saves the plant
    Then the error "Plant name already exists" is shown in red below the plant Name
    And the Admin stays on the Add Plant page
    And the plant "Jade Plant" is still saved

  @PLT-UI-10
  Scenario: PLT-UI-10 - Edit plant
    Given the plant "Echeveria" exists in "Succulents" with price 9.50 and quantity 4
    When the Admin opens the Plants page
    And the Admin searches plants for "Echeveria"
    And the Admin clicks Edit on the plant "Echeveria"
    And the Admin changes the plant Price to "20"
    And the Admin changes the plant Quantity to "12"
    And the Admin saves the plant
    Then the Admin is on the Plants page
    And the message "Plant updated successfully" is shown
    And the plant "Echeveria" is listed with price "20.00" and quantity "12"
    And "Echeveria" with quantity 12 does not show the Low badge
