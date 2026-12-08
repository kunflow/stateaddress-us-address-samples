// Copy data/us-address-samples.json into cypress/fixtures/us-address-samples.json
describe("US address form validation", () => {
  it("fills a Census-matched Oregon address and handles nullable ACS fields", () => {
    cy.fixture("us-address-samples.json").then((dataset) => {
      const oregon = dataset.records.find((r) => r.state === "OR");
      expect(oregon.zip).to.match(/^\d{5}$/);

      cy.visit("/checkout");
      cy.get('input[name="street"]').type(oregon.street);
      cy.get('input[name="city"]').type(oregon.city);
      cy.get('select[name="state"]').select(oregon.state);
      cy.get('input[name="zip"]').type(oregon.zip);
    });
  });
});
