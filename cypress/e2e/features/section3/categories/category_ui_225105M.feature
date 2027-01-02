@UI @Categories @225105M
Feature: Category Management - UI (SRS 6.3)
  Automated test cases TC_S3_UI_017 and TC_S3_UI_026-029 (tester 225105M),
  from IS4600_Task3_Section3_TestCases_v0.6.
  TC_S3_UI_029 opens the list with ?size=100 (the page keeps its list state in the URL),
  so every category is on one page and the whole sort order can be checked.

  Background:
    Given the Admin is logged in to the Admin App

  @TC_S3_UI_017
  Scenario: TC_S3_UI_017 - Open the Edit Category page with a non-existent ID
    Given no category with ID 99999 exists
    When the Admin types "/admin/categories/edit/99999" in the address bar
    Then the Edit Category page shows "Category not found"
    And a "Back to Categories" button leads back to the Categories list
    And no category form is shown

  @TC_S3_UI_026
  Scenario: TC_S3_UI_026 - Delete an unused category after confirmation
    Given no category named "Tmp225105" exists
    And the main category "Tmp225105" exists
    When the Admin opens the Categories page
    And the Admin clicks Delete on the "Tmp225105" row
    Then a dialog titled "Delete category" shows 'Are you sure you want to delete the category "Tmp225105"?'
    And the dialog has "Cancel" and "Delete" buttons
    When the Admin clicks "Delete" in the dialog
    Then the message "Category deleted successfully" is shown
    And "Tmp225105" is no longer listed on the Categories page
    And the category "Tmp225105" is not listed when searching categories

  @TC_S3_UI_027
  Scenario: TC_S3_UI_027 - Delete a main category that has 2 sub-categories
    Given the sub-category "Ferns" exists under "Patio"
    And the sub-category "Mosses" exists under "Patio"
    When the Admin opens the Categories page
    And the Admin clicks Delete on the "Patio" row
    Then a dialog titled "Delete category" shows 'Are you sure you want to delete the category "Patio"?'
    When the Admin clicks "Delete" in the dialog
    Then the error message "Category cannot be deleted because it has 2 sub-categories." is shown
    And "Patio" is still listed on the Categories page
    And the category "Patio" is listed when searching categories

  @TC_S3_UI_028
  Scenario: TC_S3_UI_028 - Change a sub-category with plants into a main category
    Given the sub-category "Succulent" exists under "Balcony"
    And the sub-category "Succulent" has exactly 2 plants "Aloe Vera" and "Jade Plant"
    When the Admin opens the Edit Category page for "Succulent"
    And selects "None (main category)" as the Parent Category
    And clicks Save
    Then the error "A category with plants must stay a sub-category" is shown in red below Parent Category
    And the Admin stays on the Edit Category page for "Succulent"
    And the category "Succulent" is still under "Balcony"

  @TC_S3_UI_029
  Scenario: TC_S3_UI_029 - Sort categories by Parent ascending and descending
    Given the sub-category "Succulent" exists under "Balcony"
    And the sub-category "Herbs" exists under "Garden"
    When the Admin opens the Categories page with 100 rows per page
    And the Admin clicks the Parent column header
    Then the Parent header shows the ascending sort arrow
    And main categories are listed first, then sub-categories by parent name from A to Z
    And the sub-category "Succulent" of "Balcony" is listed before "Herbs" of "Garden"
    When the Admin clicks the Parent column header
    Then the Parent header shows the descending sort arrow
    And sub-categories are listed first by parent name from Z to A, then main categories
    And the sub-category "Herbs" of "Garden" is listed before "Succulent" of "Balcony"
