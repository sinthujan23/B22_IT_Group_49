@section1 @API @BuyPlant @224164H
Feature: Buy Plant (Client API)
  SRS v2.2 sections 4.2, 4.6, 7.5. Test cases TC_S1_API_016 to TC_S1_API_024 (tester 224164H).
  Each scenario creates its own plants through the Admin API, so the run does not depend on
  data already in the database.

  Background:
    Given the QA Training App is running
    And I am logged in to the Admin API
    And Client A is logged in

  @TC_S1_API_016
  Scenario: TC_S1_API_016 Buy Plant page data shows the exact available stock
    Given a plant "Aloe Vera" with price 9.99 and stock 6 exists
    When Client A requests the Buy Plant data for "Aloe Vera"
    Then the response status is 200
    And the response message is "Purchase details retrieved successfully"
    And the Buy Plant data shows "Aloe Vera" with unit price 9.99 and available stock 6
    And the Buy Plant data says the plant is in stock

  @TC_S1_API_017
  Scenario: TC_S1_API_017 Buy Plant page data for an out-of-stock plant
    Given a plant "Orchid" with price 25.00 and stock 0 exists
    When Client A requests the Buy Plant data for "Orchid"
    Then the response status is 200
    And the response message is "Purchase details retrieved successfully"
    And the Buy Plant data shows "Orchid" with unit price 25.00 and available stock 0
    And the Buy Plant data says the plant is out of stock

  @TC_S1_API_018
  Scenario: TC_S1_API_018 Buy Plant page data for a plant ID that does not exist
    When Client A requests the Buy Plant data for plant ID 99999
    Then the response status is 404
    And the response message is "Plant not found"

  @TC_S1_API_019 @BUG-002
  Scenario: TC_S1_API_019 Client buys a plant with a valid quantity
    Given a plant "Basil" with price 4.50 and stock 50 exists
    When Client A buys 4 of "Basil"
    Then the response status is 201
    And the response message is "Purchase completed successfully."
    And the purchase data shows 4 of "Basil" at unit price 4.50 with total 18.00
    And the stock of "Basil" is 46
    And the Admin Sales list shows the purchase of "Basil" by Client A

  @TC_S1_API_020
  Scenario: TC_S1_API_020 Client buys more than the available stock
    Given a plant "Aloe Vera" with price 9.99 and stock 6 exists
    When Client A buys 7 of "Aloe Vera"
    Then the response status is 400
    And the response message is "Validation failed"
    And the response error for "quantity" is "Only 6 items available in stock"
    And the stock of "Aloe Vera" is 6

  @TC_S1_API_021
  Scenario: TC_S1_API_021 Client buys a plant that is out of stock
    Given a plant "Orchid" with price 25.00 and stock 0 exists
    When Client A buys 1 of "Orchid"
    Then the response status is 409
    And the response message is "This plant is out of stock"
    And Client A's purchases do not include "Orchid"

  @TC_S1_API_022
  Scenario: TC_S1_API_022 Client buys with a decimal quantity
    Given a plant "Rose" with price 12.50 and stock 20 exists
    When Client A sends a purchase of "Rose" with quantity 1.5
    Then the response status is 400
    And the response message is "Validation failed"
    And the response error for "quantity" is "Quantity must be a whole number"
    And Client A's purchases do not include "Rose"

  @TC_S1_API_023
  Scenario: TC_S1_API_023 Client buys without a quantity
    Given a plant "Rose" with price 12.50 and stock 20 exists
    When Client A sends a purchase of "Rose" without a quantity
    Then the response status is 400
    And the response message is "Validation failed"
    And the response error for "quantity" is "Quantity is required"
    And Client A's purchases do not include "Rose"

  @TC_S1_API_024
  Scenario: TC_S1_API_024 Admin token cannot use the Client purchase API
    Given a plant "Tulip" with price 8.00 and stock 10 exists
    When the Admin token is used to buy 1 of "Tulip"
    Then the response status is 403
    And the response message is "You do not have permission to access this resource"
    And the stock of "Tulip" is 10
