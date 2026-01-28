describe('Recording 13/10/2025 at 01:06:34', () => {
  it('tests Recording 13/10/2025 at 01:06:34', () => {
    cy.viewport(1261, 857);
    cy.visit('http://localhost:3000/hermes/projects-create');

    /* ==== Generated with Cypress Studio ==== */
    cy.get('[href="/hermes/projects-create"] > span').click();
    cy.get('input[data-testid="project-title-input"]').type(
      'Sample test Project #' + Math.random().toString(36).substring(2, 6),
    );
    cy.get('.select-wrapper select')
      .eq(1)
      .get('select')
      .eq(1)
      .select('30568921197213', { force: true });
    cy.get('.select-wrapper select').eq(2).get('select').eq(2).select('en-US', { force: true });
    cy.get('.select-wrapper select').eq(3).get('select').eq(3).select('de-DE', { force: true });
    cy.get('.select-wrapper select').eq(3).get('select').eq(3).select('fr-FR', { force: true });
    cy.get('input[data-testid="project-target-date-input"]').type('2025-12-31', { force: true });
    cy.get('.select-wrapper select')
      .eq(0)
      .get('select')
      .eq(0)
      .select('Forward Translation with Review', { force: true });
    cy.get('input[data-testid="project-file-upload-input"]').selectFile(
      'cypress/fixtures/report (12).pdf',
      { force: true },
    );
    cy.get('textarea[data-testid="project-description-input"]').type(
      'Sample test description  #' + Math.random().toString(36).substring(2, 6),
      { force: true },
    );
    // cy.get('#project-create-submit-button').click();
    /* ==== End Cypress Studio ==== */
    /* ==== Generated with Cypress Studio ==== */
    cy.get('[data-testid="project-create-submit-button"] > .rt-Text').click();
    /* ==== End Cypress Studio ==== */
  });
});
