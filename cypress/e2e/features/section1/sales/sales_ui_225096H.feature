@section1 @UI @Sales @225096H
Feature: Sales pages (Admin App)
  SRS v2.2 sections 6.5.1, 6.5.2. Test cases TC_S1_UI_001 to TC_S1_UI_015 (tester 225096H).
  Pages: /admin/sales (Sales list) and /admin/sales/new (Sell Plant)

  Background:
    Given the QA Training App is running
    And I am logged in to the Admin API
    And the Admin is logged in to the Admin App

  @TC_S1_UI_001
  Scenario: TC_S1_UI_001 Sales list columns and Customer values
    Given Client A is logged in
    And a plant "Rose" with price 12.50 and stock 20 exists
    And a plant "Basil" with price 4.50 and stock 50 exists
    And the Admin sells 2 of "Rose"
    And Client A has bought 4 of "Basil"
    When the Admin opens the Sales page
    Then the sales table has these columns:
      | Plant       |
      | Quantity    |
      | Total price |
      | Sold date   |
      | Customer    |
      | Actions     |
    And the sale row for "Rose" shows quantity "2", total "25.00" and customer "Admin"
    And the sale row for "Basil" shows quantity "4", total "18.00" and Client A's username
    And every sale row has a Delete action

  @TC_S1_UI_002
  Scenario: TC_S1_UI_002 Default sort by Sold date and sort by Total price
    Given a plant "Rose" with price 12.50 and stock 20 exists
    And a plant "Mint" with price 3.25 and stock 5 exists
    And a plant "Jade Plant" with price 18.00 and stock 12 exists
    And the Admin sells 2 of "Rose"
    And more than a second passes
    And the Admin sells 1 of "Mint"
    And more than a second passes
    And the Admin sells 3 of "Jade Plant"
    When the Admin opens the Sales page with Admin sales only and 100 rows per page
    Then the sale rows for "Jade Plant", "Mint" and "Rose" appear in that order
    When the Admin sorts the sales by Total price ascending
    Then the sale rows for "Mint", "Rose" and "Jade Plant" appear in that order
    And the sale rows are in order of total price, lowest first

  @TC_S1_UI_003
  Scenario: TC_S1_UI_003 Search sales by part of a plant name in a different case
    Given a plant "Rose" with price 12.50 and stock 20 exists
    And a plant "Tulip" with price 8.00 and stock 10 exists
    And a plant "Basil" with price 4.50 and stock 50 exists
    And the Admin sells 1 of "Tulip"
    And the Admin sells 1 of "Basil"
    And the Admin sells 1 of "Rose"
    When the Admin opens the Sales page
    And the Admin searches the sales for "rOS"
    Then a sale row for "Rose" is shown
    And no sale row for "Tulip" is shown
    And no sale row for "Basil" is shown
    And every sale row has a plant name containing "rOS" in any letter case

  @TC_S1_UI_004
  Scenario: TC_S1_UI_004 Filter sales by customer type Admin
    Given Client A is logged in
    And a plant "Rose" with price 12.50 and stock 20 exists
    And a plant "Basil" with price 4.50 and stock 50 exists
    And the Admin sells 2 of "Rose"
    And Client A has bought 4 of "Basil"
    When the Admin opens the Sales page
    Then the customer type filter shows "All"
    And a sale row for "Rose" is shown
    And a sale row for "Basil" is shown
    When the Admin filters the sales by customer type "Admin"
    Then a sale row for "Rose" is shown
    And no sale row for "Basil" is shown
    And every sale row has the customer "Admin"
    When the Admin filters the sales by customer type "All"
    Then a sale row for "Rose" is shown
    And a sale row for "Basil" is shown

  @TC_S1_UI_005
  Scenario: TC_S1_UI_005 Sold date filter with From date after To date
    Given a plant "Rose" with price 12.50 and stock 20 exists
    And the Admin sells 1 of "Rose"
    When the Admin opens the Sales page
    And the Admin enters the sold dates from "2026-11-25" to "2026-11-24" and clicks Search
    Then the sales list is not filtered by sold date
    And a sale row for "Rose" is shown
    And the Sales page shows the error "soldFrom must be on or before soldTo"

  @TC_S1_UI_006
  Scenario: TC_S1_UI_006 Sales list empty-state message
    # Other sales are never deleted, so the empty list comes from a search that matches nothing.
    When the Admin opens the Sales page
    And the Admin searches the sales for a text that matches no sale
    Then the Sales page shows "No sales found" and no sale rows
    And the Sell Plant button is available

  @TC_S1_UI_007
  Scenario: TC_S1_UI_007 Sell Plant button opens the Sell Plant page
    When the Admin opens the Sales page
    And the Admin clicks the Sell Plant button
    Then the Sell Plant page opens with a Plant dropdown, a Quantity field, Sell and Cancel

  @TC_S1_UI_008
  Scenario: TC_S1_UI_008 Sell Plant dropdown shows only in-stock plants by name
    Given these plants for sale exist:
      | name      | price | stock |
      | Rose      | 12.50 | 20    |
      | Lily      | 15.00 | 3     |
      | Orchid    | 25.00 | 0     |
      | Aloe Vera | 9.99  | 6     |
    When the Admin opens the Sell Plant page
    Then the Plant dropdown includes these options in this order:
      | Aloe Vera | (Stock: 6)  |
      | Lily      | (Stock: 3)  |
      | Rose      | (Stock: 20) |
    And the Plant dropdown does not include "Orchid"
    And the Plant dropdown is sorted by name

  @TC_S1_UI_009
  Scenario: TC_S1_UI_009 Sell a plant successfully from the Sell Plant page
    Given a plant "Tulip" with price 8.00 and stock 10 exists
    When the Admin opens the Sell Plant page
    And the Admin selects "Tulip" with stock 10 to sell
    And the Admin enters the sale quantity "3"
    And the Admin submits the sale
    Then the Admin is on the Sales page
    And the message "Sale completed successfully" is shown
    And the sale row for "Tulip" shows quantity "3", total "24.00" and customer "Admin"
    And the Plants page shows quantity "7" for "Tulip"

  @TC_S1_UI_010
  Scenario: TC_S1_UI_010 Sell more than the available stock
    Given a plant "Lily" with price 15.00 and stock 3 exists
    When the Admin opens the Sell Plant page
    And the Admin selects "Lily" with stock 3 to sell
    And the Admin enters the sale quantity "5"
    And the Admin submits the sale
    Then the error "Only 3 items available in stock" is shown in red below the sale Quantity
    And the Admin stays on the Sell Plant page
    And no sale of "Lily" is recorded
    And the stock of "Lily" is 3

  @TC_S1_UI_011
  Scenario: TC_S1_UI_011 Sell without selecting a plant
    When the Admin opens the Sell Plant page
    And the Admin enters the sale quantity "1"
    And the Admin submits the sale
    Then the error "Plant is required" is shown in red below the sale Plant
    And the Admin stays on the Sell Plant page
    And no sale was sent to the API

  @TC_S1_UI_012
  Scenario: TC_S1_UI_012 Sell with the Quantity field empty
    Given a plant "Rose" with price 12.50 and stock 20 exists
    When the Admin opens the Sell Plant page
    And the Admin selects "Rose" with stock 20 to sell
    And the Admin clears the sale quantity
    And the Admin submits the sale
    Then the error "Quantity is required" is shown in red below the sale Quantity
    And no sale of "Rose" is recorded
    And the stock of "Rose" is 20

  @TC_S1_UI_013
  Scenario: TC_S1_UI_013 Sell with a decimal quantity
    Given a plant "Basil" with price 4.50 and stock 50 exists
    When the Admin opens the Sell Plant page
    And the Admin selects "Basil" with stock 50 to sell
    And the Admin enters the sale quantity "2.5"
    And the Admin submits the sale
    Then the error "Quantity must be a whole number" is shown in red below the sale Quantity
    And no sale of "Basil" is recorded

  @TC_S1_UI_014
  Scenario: TC_S1_UI_014 Cancel on the Sell Plant page does not create a sale
    Given a plant "Jade Plant" with price 18.00 and stock 12 exists
    When the Admin opens the Sell Plant page
    And the Admin selects "Jade Plant" with stock 12 to sell
    And the Admin enters the sale quantity "2"
    And the Admin clicks Cancel on the Sell Plant page
    Then the Admin is on the Sales page
    When the Admin searches the sales for the plant "Jade Plant"
    Then the Sales page shows "No sales found" and no sale rows
    And the stock of "Jade Plant" is 12

  @TC_S1_UI_015
  Scenario: TC_S1_UI_015 Delete a sale after confirmation
    Given a plant "Snake Plant" with price 22.40 and stock 8 exists
    And the Admin sells 3 of "Snake Plant"
    And the stock of "Snake Plant" is 5
    When the Admin opens the Sales page
    And the Admin clicks Delete on the sale of "Snake Plant"
    Then a prompt asks to confirm deleting the sale of "Snake Plant"
    And a sale row for "Snake Plant" is shown
    When the Admin clicks "Delete" in the dialog
    Then the message "Sale deleted successfully" is shown
    And no sale row for "Snake Plant" is shown
    And the Plants page shows quantity "8" for "Snake Plant"
