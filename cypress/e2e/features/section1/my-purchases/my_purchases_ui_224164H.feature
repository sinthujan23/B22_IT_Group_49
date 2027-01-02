@section1 @UI @MyPurchases @224164H
Feature: My Purchases page (Client App)
  SRS v2.2 sections 2.4, 2.5, 3.4, 7.6. Test cases TC_S1_UI_026 to TC_S1_UI_030 (tester 224164H).
  Page: /client/purchases

  Background:
    Given the QA Training App is running
    And I am logged in to the Admin API

  @TC_S1_UI_026
  Scenario: TC_S1_UI_026 Guest opens My Purchases by URL
    Given Client A is logged in
    And a plant "Tulip" with price 8.00 and stock 10 exists
    And Client A has bought 1 of "Tulip"
    When a Guest opens My Purchases
    Then the Guest is on the Client login page with the return page "/client/purchases"
    When the Guest logs in as Client A
    Then My Purchases is shown
    And a row for "Tulip" is shown

  @TC_S1_UI_027 @BUG-001 @BUG-03 @DEFECT-registered-client-cannot-login
  Scenario: TC_S1_UI_027 My Purchases empty-state message
    # A Client with no purchases is needed, so a new Client is registered for each run.
    Given a newly registered Client has logged in
    When the new Client opens My Purchases
    Then the empty message "You have not made any purchases yet." is shown with a "Browse plants" button
    And no purchase rows are shown

  @TC_S1_UI_028 @BUG-005 @DEFECT-purchase-time-in-UTC
  Scenario: TC_S1_UI_028 My Purchases columns and no edit or cancel actions
    Given Client A is logged in
    And a plant "Rose" with price 12.50 and stock 20 exists
    And Client A has bought 2 of "Rose"
    When Client A opens My Purchases
    Then the purchases table has these columns:
      | Plant          |
      | Quantity       |
      | Unit Price     |
      | Total Price    |
      | Purchase Date  |
    And the row for "Rose" shows quantity "2", unit price "12.50" and total "25.00"
    And the purchase date of "Rose" is shown in Sri Lanka time
    And the purchase rows have no Edit, Cancel or Delete actions

  @TC_S1_UI_029
  Scenario: TC_S1_UI_029 My Purchases keeps the price paid after a price change
    Given Client A is logged in
    And a plant "Tulip" with price 8.00 and stock 10 exists
    And Client A has bought 3 of "Tulip"
    When the Admin changes the price of "Tulip" to 11.00
    And Client A opens My Purchases
    Then the row for "Tulip" shows quantity "3", unit price "8.00" and total "24.00"

  @TC_S1_UI_030
  Scenario: TC_S1_UI_030 My Purchases default sort and sort by plant name
    Given Client A is logged in
    And a plant "Tulip" with price 8.00 and stock 10 exists
    And a plant "Aloe Vera" with price 9.99 and stock 6 exists
    And a plant "Rose" with price 12.50 and stock 20 exists
    And Client A has bought 1 of "Tulip"
    And Client A has bought 1 of "Aloe Vera"
    And Client A has bought 1 of "Rose"
    When Client A opens My Purchases
    Then the rows for "Rose", "Aloe Vera" and "Tulip" appear in that order
    When the Client sorts My Purchases by "Plant"
    Then the page address contains "sortBy=plantName&sortDir=asc"
    And the "Plant" column shows an ascending arrow
    And the purchase rows are in order of plant name, A to Z
