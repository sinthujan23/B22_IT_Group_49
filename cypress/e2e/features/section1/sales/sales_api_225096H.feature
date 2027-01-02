@section1 @API @Sales @225096H
Feature: Sales (Admin API)
  SRS v2.2 sections 3.2, 4.1, 4.2, 4.6, 4.9, 6.5.1, 6.5.2. Test cases TC_S1_API_001 to TC_S1_API_015
  (tester 225096H). Each scenario creates its own plants and sales and removes them afterwards.

  Background:
    Given the QA Training App is running
    And I am logged in to the Admin API

  @TC_S1_API_001
  Scenario: TC_S1_API_001 Admin sells a plant with a valid quantity
    Given a plant "Rose" with price 12.50 and stock 20 exists
    When the Admin sends a sale of 3 of "Rose"
    Then the response status is 201
    And the response message is "Sale completed successfully"
    And the sale data shows 3 of "Rose" at unit price 12.50 with total 37.50 sold by Admin
    And the stock of "Rose" is 17

  @TC_S1_API_002
  Scenario: TC_S1_API_002 Admin sells more than the available stock
    Given a plant "Lily" with price 15.00 and stock 3 exists
    When the Admin sends a sale of 4 of "Lily"
    Then the response status is 400
    And the response is marked as failed
    And the response message is "Validation failed"
    And the response error for "quantity" is "Only 3 items available in stock"
    And the stock of "Lily" is 3
    And no sale of "Lily" is recorded

  @TC_S1_API_003
  Scenario: TC_S1_API_003 Admin sells a plant that is out of stock
    Given a plant "Orchid" with price 25.00 and stock 0 exists
    When the Admin sends a sale of 1 of "Orchid"
    Then the response status is 409
    And the response is marked as failed
    And the response message is "This plant is out of stock"
    And the stock of "Orchid" is 0

  @TC_S1_API_004
  Scenario: TC_S1_API_004 Admin sells with quantity 0
    Given a plant "Tulip" with price 8.00 and stock 10 exists
    When the Admin sends a sale of 0 of "Tulip"
    Then the response status is 400
    And the response is marked as failed
    And the response message is "Validation failed"
    And the response error for "quantity" is "Quantity must be greater than 0"
    And the stock of "Tulip" is 10

  @TC_S1_API_005
  Scenario: TC_S1_API_005 Admin sells a plant ID that does not exist
    Given plant ID 99999 is not in use
    When the Admin sends a sale of 1 of plant ID 99999
    Then the response status is 400
    And the response is marked as failed
    And the response message is "Validation failed"
    And the response error for "plantId" is "Plant not found"

  @TC_S1_API_006
  Scenario: TC_S1_API_006 Client token cannot create an Admin sale
    Given Client A is logged in
    And a plant "Rose" with price 12.50 and stock 20 exists
    When Client A's token is used to send an Admin sale of 1 of "Rose"
    Then the response status is 403
    And the response is marked as failed
    And the response message is "You do not have permission to access this resource"
    And the stock of "Rose" is 20

  @TC_S1_API_007
  Scenario: TC_S1_API_007 Sell Plant dropdown lists only in-stock plants, sorted by name
    Given these plants for sale exist:
      | name        | price | stock |
      | Tulip       | 8.00  | 10    |
      | Aloe Vera   | 9.99  | 6     |
      | Basil       | 4.50  | 50    |
      | Jade Plant  | 18.00 | 12    |
      | Lily        | 15.00 | 3     |
      | Mint        | 3.25  | 1     |
      | Orchid      | 25.00 | 0     |
      | Rose        | 12.50 | 20    |
      | Snake Plant | 22.40 | 8     |
    When the Admin requests the in-stock plants
    Then the response status is 200
    And the response message is "In-stock plants retrieved successfully"
    And the in-stock plants include these labels in this order:
      | Aloe Vera   | (Stock: 6)  |
      | Basil       | (Stock: 50) |
      | Jade Plant  | (Stock: 12) |
      | Lily        | (Stock: 3)  |
      | Mint        | (Stock: 1)  |
      | Rose        | (Stock: 20) |
      | Snake Plant | (Stock: 8)  |
      | Tulip       | (Stock: 10) |
    And the in-stock plants do not include "Orchid"
    And all in-stock plants have stock and are sorted by name

  @TC_S1_API_008
  Scenario: TC_S1_API_008 Sales list shows Admin sales and Client purchases with default sort
    Given Client A is logged in
    And a plant "Rose" with price 12.50 and stock 20 exists
    And a plant "Basil" with price 4.50 and stock 50 exists
    And the Admin sells 2 of "Rose"
    And more than a second passes
    And Client A has bought 4 of "Basil"
    When the Admin requests the sales list
    Then the response status is 200
    And the response message is "Sales retrieved successfully"
    And the newest sale is 4 of "Basil" with total 18.00 bought by Client A
    And the second newest sale is 2 of "Rose" with total 25.00 sold by Admin
    And every sold date in the sales list is in UTC

  @TC_S1_API_009
  Scenario: TC_S1_API_009 Search sales by "ADMIN" returns only Admin sales
    Given Client A is logged in
    And a plant "Rose" with price 12.50 and stock 20 exists
    And a plant "Basil" with price 4.50 and stock 50 exists
    And the Admin sells 2 of "Rose"
    And Client A has bought 4 of "Basil"
    When the Admin requests the sales list with "search=ADMIN"
    Then the response status is 200
    And the sales list includes "Rose" but not "Basil"
    And every sale in the list has customer type "ADMIN"

  @TC_S1_API_010
  Scenario: TC_S1_API_010 Filter sales by customer type CLIENT
    Given Client A is logged in
    And a plant "Rose" with price 12.50 and stock 20 exists
    And a plant "Basil" with price 4.50 and stock 50 exists
    And Client A has bought 4 of "Basil"
    And the Admin sells 2 of "Rose"
    When the Admin requests the sales list with "customerType=CLIENT"
    Then the response status is 200
    And the sales list includes "Basil" but not "Rose"
    And every sale in the list has customer type "CLIENT"

  @TC_S1_API_011
  Scenario: TC_S1_API_011 Sold date filter with From after To
    When the Admin requests the sales list with "soldFrom=2026-11-25&soldTo=2026-11-24"
    Then the response status is 400
    And the response is marked as failed
    And the response message is "soldFrom must be on or before soldTo"
    And the response has no data

  @TC_S1_API_012
  Scenario: TC_S1_API_012 Sold date filter is inclusive of the From and To dates
    # "Today" is the UTC date, as written in the test case.
    Given a plant "Rose" with price 12.50 and stock 20 exists
    And the Admin sells 2 of "Rose"
    When the Admin requests the sales of "Rose" sold from and to the UTC date of the sale
    Then the response status is 200
    And the response list has 1 element
    When the Admin requests the sales of "Rose" sold from and to the day after the UTC date of the sale
    Then the response status is 200
    And the response list has 0 elements

  @TC_S1_API_013
  Scenario: TC_S1_API_013 Delete an Admin sale returns the quantity to stock
    Given a plant "Jade Plant" with price 18.00 and stock 12 exists
    And the Admin sells 4 of "Jade Plant"
    And the stock of "Jade Plant" is 8
    When the Admin sends a request to delete the sale of "Jade Plant"
    Then the response status is 200
    And the response message is "Sale deleted successfully"
    And the stock of "Jade Plant" is 12
    And no sale of "Jade Plant" is recorded

  @TC_S1_API_014
  Scenario: TC_S1_API_014 Delete a sale ID that does not exist
    When the Admin sends a request to delete sale ID 99999
    Then the response status is 404
    And the response is marked as failed
    And the response message is "Sale not found"

  @TC_S1_API_015
  Scenario: TC_S1_API_015 Sale keeps the unit price at the time of sale
    Given a plant "Snake Plant" with price 22.40 and stock 8 exists
    When the Admin sends a sale of 2 of "Snake Plant"
    Then the response status is 201
    And the sale data shows 2 of "Snake Plant" at unit price 22.40 with total 44.80 sold by Admin
    When the Admin changes the price of "Snake Plant" to 30.00
    Then the recorded sale of "Snake Plant" has unit price 22.40 and total 44.80
