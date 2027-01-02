@Section2
@PlantManagement
@224117T

Feature: Admin Plant Management API

  @API
  @TC_S2_API_04
  Scenario: Verify admin plant list second page with custom page size
    Given the admin is authenticated
    When the admin requests the second page of plants with page size 3
    Then the admin plant list API should return status 200

    @API
@TC_S2_API_05
Scenario: Verify admin plant list rejects page number zero
  Given the admin is authenticated
  When the admin requests the plant list with page number zero
  Then the admin plant list API should return status 400

  @API
@TC_S2_API_07
Scenario: Verify admin plant list rejects invalid sorting direction
  Given the admin is authenticated
  When the admin requests the plant list with invalid sorting direction
  Then the admin plant list API should reject the invalid sorting direction

  @API
@TC_S2_API_08
Scenario: Verify admin plant list sorts names in descending order
  Given the admin is authenticated
  When the admin requests the plant list sorted by name in descending order
  Then the admin plant list API should return status 200
  And the plant names should be in descending alphabetical order


  @API
@TC_S2_API_09
Scenario: Verify admin plant list returns empty records for a page beyond the last page
  Given the admin is authenticated
  When the admin requests a page beyond the last page
  Then the admin plant list API should return status 200
  And the requested page should contain no plants

  @API
@TC_S2_API_21
Scenario: Reject plant name with less than minimum length
  Given the admin is authenticated
  When the admin creates a plant with a name shorter than 3 characters
  Then the plant creation API should return status 400
  And the error message should be "Plant name must be between 3 and 25 characters"

  @API
@TC_S2_API_23
Scenario: Reject plant creation with a negative quantity
  Given the admin is authenticated
  When the admin creates a plant with a negative quantity
  Then the plant creation API should return status 400
  And the error message should be "Quantity cannot be negative"

  @API
@TC_S2_API_25
Scenario: Reject admin plant details request without authentication token
  When the admin requests plant details without an authentication token
  Then the plant details API should return status 401
  And the response should not contain protected plant details

  @API
@TC_S2_API_28
Scenario: Verify admin can retrieve an existing plant by ID
  Given the admin is authenticated
  When the admin requests the details of ApiLookupPlant
  Then the plant details API should return status 200
  And the response should contain the correct ApiLookupPlant details

  @API
@TC_S2_API_29
Scenario: Verify admin plant list requires authentication
  When an unauthenticated user requests the admin plant list
  Then the admin plant list API should return status 401
  And the response should not contain protected plant records