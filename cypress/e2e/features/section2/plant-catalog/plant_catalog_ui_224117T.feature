@Section2
@PlantCatalog
@224117T
Feature: Client Plant Catalog UI

  @UI
  @TC_S2_UI_29
  Scenario: Filter public catalog by sub-category
    Given the guest opens the public Plant Catalog
    When the guest selects the "Succulent" sub-category
    Then the catalog should display the plant "Jade Plant"
    And the catalog should not display the plant "FernOne"


    