@UI @Categories @225063F
Feature: Category Management - UI (SRS 6.3)
  Automated test cases TC_S3_UI_001-003, 006 and 011-013 (tester 225063F),
  from IS4600_Task3_Section3_TestCases_v0.6.

  Background:
    Given the Admin is logged in to the Admin App

  @TC_S3_UI_001
  Scenario: TC_S3_UI_001 - Search categories by part of the name in a different case
    Given the main category "Indoor" exists
    And the main category "Outdoor" exists
    When the Admin opens the Categories page
    And the Admin searches categories for "DOOR"
    Then the categories "Indoor" and "Outdoor" are listed
    When the Admin searches categories for "xyz123"
    Then no category rows are shown and "No category found" is displayed
    And the list summary is empty

  @TC_S3_UI_002
  Scenario: TC_S3_UI_002 - Add a sub-category under a main category
    Given the main category "Outdoor" exists
    And no category named "Climbers" exists
    When the Admin opens the Add Category page
    And enters "Climbers" as the Category Name
    And selects "Outdoor" as the Parent Category
    And clicks Save
    Then the Admin is on the Categories page
    And the message "Category created successfully" is shown
    And the category "Climbers" is listed with parent "Outdoor"

  @TC_S3_UI_003
  Scenario: TC_S3_UI_003 - Add category with a 2-character name
    When the Admin opens the Add Category page
    And enters "Ab" as the Category Name
    And selects "None (main category)" as the Parent Category
    And clicks Save
    Then the error "Category name must be between 3 and 10 characters" is shown in red below Category Name
    And the Admin stays on the Add Category page
    And the category "Ab" is not listed when searching categories

  @TC_S3_UI_006
  Scenario: TC_S3_UI_006 - Cancel on the Add Category page does not save
    Given no category named "Bonsai" exists
    When the Admin opens the Add Category page
    And enters "Bonsai" as the Category Name
    And selects "None (main category)" as the Parent Category
    And clicks Cancel
    Then the Admin is on the Categories page
    And no message is shown
    When the Admin searches categories for "Bonsai"
    Then no category rows are shown and "No category found" is displayed

  @TC_S3_UI_011
  Scenario: TC_S3_UI_011 - Add category with only spaces in name
    When the Admin opens the Add Category page
    And enters "     " as the Category Name
    And selects "None (main category)" as the Parent Category
    And clicks Save
    Then the error "Category name is required" is shown in red below Category Name
    And the Admin stays on the Add Category page

  @TC_S3_UI_012
  Scenario: TC_S3_UI_012 - Add duplicate category name under same parent (different case)
    Given the main category "Indoor" exists
    When the Admin opens the Add Category page
    And enters "indoor" as the Category Name
    And selects "None (main category)" as the Parent Category
    And clicks Save
    Then the error "Category name already exists" is shown in red below Category Name
    And the Admin stays on the Add Category page

  @TC_S3_UI_013
  Scenario: TC_S3_UI_013 - Edit Category parent dropdown options
    Given the main category "Indoor" exists
    And the sub-category "Palms" exists under "Outdoor"
    When the Admin opens the Edit Category page for "Indoor"
    Then the Parent Category dropdown includes "None (main category)" and "Outdoor"
    And the Parent Category dropdown does not include "Indoor"
    And the Parent Category dropdown does not include "Palms"
    And the Parent Category dropdown lists only main categories
