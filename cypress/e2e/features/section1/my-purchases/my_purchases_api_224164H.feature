@section1 @API @MyPurchases @224164H
Feature: My Purchases (Client API)
  SRS v2.2 sections 4.2, 4.3, 4.8, 6.5.1, 7.5, 7.6. Test cases TC_S1_API_025 to TC_S1_API_030
  (tester 224164H).

  Background:
    Given the QA Training App is running
    And I am logged in to the Admin API

  @TC_S1_API_025
  Scenario: TC_S1_API_025 My Purchases without a token
    When My Purchases is requested without a token
    Then the response status is 401
    And the response message is "Authentication required"
    And the response has no purchase data

  @TC_S1_API_026 @BUG-001
  Scenario: TC_S1_API_026 My Purchases returns only the logged-in Client's purchases
    Given Client A is logged in
    And Client B is logged in
    And a plant "Tulip" with price 8.00 and stock 10 exists
    And a plant "Jade Plant" with price 18.00 and stock 12 exists
    And Client A has bought 1 of "Tulip"
    And Client B has bought 1 of "Jade Plant"
    When Client A requests My Purchases
    Then the response status is 200
    And the list includes "Tulip" and does not include "Jade Plant"
    When Client B requests My Purchases
    Then the response status is 200
    And the list includes "Jade Plant" and does not include "Tulip"

  @TC_S1_API_027
  Scenario: TC_S1_API_027 Sort My Purchases by total price ascending
    Given Client A is logged in
    And a plant "Rose" with price 12.50 and stock 20 exists
    And a plant "Mint" with price 3.25 and stock 5 exists
    And a plant "Snake Plant" with price 22.40 and stock 8 exists
    And Client A has bought 2 of "Rose"
    And Client A has bought 1 of "Mint"
    And Client A has bought 1 of "Snake Plant"
    When Client A requests My Purchases sorted by "totalPrice" "asc"
    Then the response status is 200
    And the response message is "Purchases retrieved successfully"
    And the purchases are in ascending order of total price
    And "Mint" comes before "Snake Plant" and "Snake Plant" comes before "Rose"

  @TC_S1_API_028
  Scenario: TC_S1_API_028 Sort My Purchases by an unsupported field
    Given Client A is logged in
    When Client A requests My Purchases sorted by "price" "asc"
    Then the response status is 400
    And the response message is "Invalid sortBy value. Allowed: purchaseDate, plantName, quantity, totalPrice"

  @TC_S1_API_029 @BUG-002
  Scenario: TC_S1_API_029 Client purchase deleted by Admin disappears from My Purchases
    Given Client A is logged in
    And a plant "Lily" with price 15.00 and stock 3 exists
    And Client A has bought 2 of "Lily"
    When the Admin deletes Client A's purchase of "Lily"
    Then the response status is 200
    And the response message is "Sale deleted successfully"
    And Client A's purchases do not include "Lily"
    And the stock of "Lily" is 3

  @TC_S1_API_030 @BUG-002
  Scenario: TC_S1_API_030 Client buys the entire remaining stock
    Given Client A is logged in
    And a plant "Mint" with price 3.25 and stock 1 exists
    When Client A buys 1 of "Mint"
    Then the response status is 201
    And the response message is "Purchase completed successfully."
    When Client A requests the Buy Plant data for "Mint"
    Then the response status is 200
    And the Buy Plant data says the plant is out of stock
    When Client A buys 1 of "Mint"
    Then the response status is 409
    And the response message is "This plant is out of stock"
