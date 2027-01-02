@section1 @UI @BuyPlant @224164H
Feature: Buy Plant page (Client App)
  SRS v2.2 sections 3.4, 7.5. Test cases TC_S1_UI_016 to TC_S1_UI_025 (tester 224164H).
  Page: /client/plants/{id}/buy

  Background:
    Given the QA Training App is running
    And I am logged in to the Admin API
    And Client A is logged in

  @TC_S1_UI_016
  Scenario: TC_S1_UI_016 Buy Plant page layout and defaults
    Given a plant "Jade Plant" with price 18.00 and stock 12 exists
    When Client A opens the Buy Plant page for "Jade Plant"
    Then the Buy Plant page shows "Jade Plant" with unit price "18.00" and available stock "12"
    And the Quantity field shows "1"
    And the Total Price shows "18.00"
    And the Confirm Purchase button is enabled
    And the Cancel button is shown

  @TC_S1_UI_017
  Scenario: TC_S1_UI_017 Total Price updates when the quantity changes
    Given a plant "Rose" with price 12.50 and stock 20 exists
    When Client A opens the Buy Plant page for "Rose"
    And the Client enters quantity "4"
    Then the Total Price shows "50.00"
    When the Client enters quantity "7"
    Then the Total Price shows "87.50"

  @TC_S1_UI_018 @BUG-002
  Scenario: TC_S1_UI_018 Complete a purchase successfully
    Given a plant "Aloe Vera" with price 9.99 and stock 6 exists
    When Client A opens the Buy Plant page for "Aloe Vera"
    And the Client enters quantity "2"
    And the Client clicks Confirm Purchase
    Then the Client is on My Purchases with the message "Purchase completed successfully."
    And the row for "Aloe Vera" shows quantity "2", unit price "9.99" and total "19.98"
    When Client A opens the Buy Plant page for "Aloe Vera"
    Then the Available Stock shows "4"

  @TC_S1_UI_019
  Scenario: TC_S1_UI_019 Open the Buy Plant page of an out-of-stock plant by URL
    Given a plant "Orchid" with price 25.00 and stock 0 exists
    When Client A opens the Buy Plant page for "Orchid"
    Then the out-of-stock message "This plant is out of stock" is shown
    And the Confirm Purchase button is disabled

  @TC_S1_UI_020
  Scenario: TC_S1_UI_020 Open the Buy Plant page with a non-existent plant ID
    When Client A opens the Buy Plant page for plant ID 99999
    Then the page shows "Plant not found"
    And the purchase form is not shown

  @TC_S1_UI_021 @BUG-003
  Scenario: TC_S1_UI_021 Buy with quantity 0
    Given a plant "Tulip" with price 8.00 and stock 10 exists
    When Client A opens the Buy Plant page for "Tulip"
    And the Client enters quantity "0"
    And the Client clicks Confirm Purchase
    Then the quantity error "Quantity must be greater than 0" is shown
    And the Total Price shows "–"
    And the stock of "Tulip" is 10

  @TC_S1_UI_022
  Scenario: TC_S1_UI_022 Buy more than the available stock
    Given a plant "Snake Plant" with price 22.40 and stock 8 exists
    When Client A opens the Buy Plant page for "Snake Plant"
    And the Client enters quantity "9"
    And the Client clicks Confirm Purchase
    Then the quantity error "Only 8 items available in stock" is shown
    And the stock of "Snake Plant" is 8

  @TC_S1_UI_023
  Scenario: TC_S1_UI_023 Stock drops after the Buy Plant page loads
    # The test case uses two browsers. Cypress drives one, so the Admin sale in the
    # middle is made through the Admin API, which is the same action as in the Admin App.
    Given a plant "Lily" with price 15.00 and stock 3 exists
    When Client A opens the Buy Plant page for "Lily"
    And the Client enters quantity "3"
    And the Admin sells 2 of "Lily"
    And the Client clicks Confirm Purchase
    Then the quantity error "Only 1 items available in stock" is shown
    And the Available Stock shows "1"
    And the stock of "Lily" is 1
    And Client A's purchases do not include "Lily"

  @TC_S1_UI_024
  Scenario: TC_S1_UI_024 Cancel on the Buy Plant page returns to Plant Details
    Given a plant "Basil" with price 4.50 and stock 50 exists
    When Client A opens the Buy Plant page for "Basil"
    And the Client enters quantity "5"
    And the Client clicks Cancel
    Then the Plant Details page of "Basil" is shown
    And Client A's purchases do not include "Basil"
    And the stock of "Basil" is 50

  @TC_S1_UI_025
  Scenario: TC_S1_UI_025 Guest opens the Buy Plant page by URL
    Given a plant "Rose" with price 12.50 and stock 20 exists
    When a Guest opens the Buy Plant page for "Rose"
    Then the Guest is on the Client login page with the return page of the Buy Plant page for "Rose"
    When the Guest logs in as Client A
    Then the Buy Plant page for "Rose" is shown
