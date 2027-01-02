
@Section2
@PlantManagement
@224117T
Feature: Admin Plant Management UI

  Background:
    Given the admin is authenticated
    And the admin opens the Plant Management page

  @UI
  @TC_S2_UI_06
  Scenario: Filter plants by sub-category
    When the admin selects the "sub" category "Ind"
    Then only plants belonging to the "Ind" sub-category should be displayed

  @UI
  @TC_S2_UI_07
  Scenario: Filter plants by main category
    When the admin selects the "main" category "All Big"
    Then only plants belonging to the "All Big" category and its sub-categories should be displayed

  @UI
  @TC_S2_UI_08
  Scenario: Filter plants by invalid category
    When the admin navigates to the plant list with an invalid category ID
    Then the plant list should display "No Plants Found"

  @UI
  @TC_S2_UI_09
  Scenario: Verify Add Plant button navigation
    When the admin clicks the Add Plant button
    Then the admin should navigate to the Add Plant page

  @UI
  @TC_S2_UI_10
  Scenario: Verify Edit action navigation for a selected plant
    When the admin clicks the Edit action for the first plant
    Then the admin should navigate to the Edit Plant page for that plant

  @UI
  @TC_S2_UI_17
  Scenario: Verify that the Quantity field is mandatory
    When the admin opens the Add Plant page
    And the admin enters plant details with an empty quantity
    And the admin clicks the Save button
    Then the quantity required validation message should be displayed
    And the plant should not be created

  @UI
  @TC_S2_UI_18
  Scenario: Verify that the Quantity field accepts only whole numbers
    When the admin opens the Add Plant page
    And the admin enters plant details with decimal quantity
    And the admin clicks the Save button
    Then the quantity whole number validation message should be displayed
    And the plant should not be created

  @UI
  @TC_S2_UI_19
  Scenario: Reject an empty price
    When the admin opens the Add Plant page
    And the admin enters plant details with an empty price
    And the admin clicks the Save button
    Then the price required validation message should be displayed
    And the plant should not be created

  @UI
  @TC_S2_UI_20
  Scenario: Accept zero initial quantity
    When the admin opens the Add Plant page
    And the admin enters plant details with zero quantity
    And the admin clicks the Save button
    Then the plant should be created successfully
    And the plant should appear in the Plant List with quantity zero and Low badge

  @UI
  @TC_S2_UI_21
  Scenario: Reject negative quantity during editing
    When the admin clicks Edit for plant "Golden Barrel"
    And the admin changes the quantity to negative one
    And the admin clicks the Save button
    Then the negative quantity validation message should be displayed
    And the original plant quantity should remain 5

  @UI
  @TC_S2_UI_22
  Scenario: Reject excessive price during editing
    When the admin clicks Edit for plant "Golden Barrel"
    And the admin changes the price to "10000.01"
    And the admin clicks the Save button
    Then the maximum price validation message should be displayed
    And the original plant price should remain "12.50"

  @BUG_003
  @UI
  Scenario: Reject zero price when adding a plant
    When the admin opens the Add Plant page
    And the admin enters valid plant details with price "0"
    And the admin clicks the Save button
    Then the price validation error should display "Price must be greater than 0"
    And the plant should not be created

  @BUG_004
  @UI
  Scenario: Navigate to the previous page after deleting the only plant on the last page
    Given the admin navigates to the last page containing only one plant
    When the admin deletes the only plant on the last page
    Then the admin should be navigated to the previous page
    And the previous page should display plants