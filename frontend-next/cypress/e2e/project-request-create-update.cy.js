describe('Recording 13/10/2025 at 01:06:34', () => {
  it('tests Recording 13/10/2025 at 01:06:34', () => {
    cy.viewport(1261, 857);
    cy.visit('http://localhost:3000/hermes/');
    cy.get('#radix-_r_3_').click();
    cy.get('li:nth-of-type(3) > span.list-item__content > span').click();
    cy.get('nav > a:nth-of-type(1)').click();
    cy.get('form > div.card button:nth-of-type(1) > span.rt-Text').click();
    cy.get('#bid-request-dropzone').within(() => {
      cy.get('.file-upload').within(() => {
        cy.get('input[type="file"]')
          .eq(0)
          .selectFile('cypress/fixtures/report (12).pdf', { force: true });
      });
    });

    cy.get('input[name="word-count-0"]').type('134');
    cy.get('button.bid-request__step-change-button--next > span.rt-Text').click({ force: true });

    cy.get('html').click();
    cy.get('html').click();
    cy.get('div.bid-request__row > div:nth-of-type(1)').click({ force: true });

    cy.get('html').click();
    cy.get('.select-wrapper.bid-request__select select').eq(0).select('fr-FR', { force: true });
    cy.get('.select-wrapper.bid-request__select select').eq(0).select('de-DE', { force: true });
    cy.get('.select-wrapper.bid-request__select select').eq(1).select('en', { force: true });
    cy.get('.select-wrapper.bid-request__select select').eq(2).select('US', { force: true });
    cy.get('.select-wrapper.bid-request__select select').eq(3).select(['Taml'], { force: true });

    cy.get('div.bid-request__custom-locale-column > div > button > span').click();

    cy.get('button.bid-request__step-change-button--next > span.rt-Text').click();

    cy.get('input[name="bid_due_date"]').type('2025-10-15');
    cy.get('input[name="project_due_date"]').type('2025-12-31');

    cy.get('table tbody tr td').eq(1).trigger('mousedown', { which: 1 });

    cy.get('table tbody tr td').eq(4).trigger('mousemove').trigger('mouseup', { force: true });

    cy.get(
      'div.card > div:nth-of-type(2) > div > div:nth-of-type(2) button:nth-of-type(1) > span.rt-Text',
    ).click();
    cy.get('table tbody tr td').eq(3).trigger('mousedown', { which: 1 });

    cy.get('table tbody tr td').eq(0).trigger('mousemove').trigger('mouseup', { force: true });
    cy.get(
      'div.card > div:nth-of-type(2) > div > div:nth-of-type(2) button:nth-of-type(1) > span.rt-Text',
    ).click();

    cy.get('input[name="milestones.0.due_date"]').type('2025-11-17');
    cy.get('input[name="milestones.1.due_date"]').type('2025-12-20');

    cy.get('button.bid-request__step-change-button--next > span.rt-Text').click();
    cy.get('input[name="project_name"]').type(
      'Test Project' + Math.random().toString(36).substring(2, 7),
    );
    cy.get('textarea[name="project_description"]').type(
      'Test Description' + Math.random().toString(36).substring(2, 7),
    );
    cy.get('textarea[name="special_instructions"]').type(
      'Test Special Instructions' + Math.random().toString(36).substring(2, 7),
    );
    cy.get('textarea[name="glossary_requirements"]').type(
      'Test Glossary Requirements' + Math.random().toString(36).substring(2, 7),
    );
    cy.get('textarea[name="style_guide_requirements"]').type(
      'Test Style Guide Requirements' + Math.random().toString(36).substring(2, 7),
    );
    cy.get('button.bid-request__step-change-button--next > span.rt-Text').click();
    cy.get('div:nth-of-type(3) > div.card span.rt-Text').click();
    /* ==== Generated with Cypress Studio ==== */
    cy.get('.bid-request__submission-title').click();
    cy.get('.bid-request__submission-message').click();
    cy.wait(10000);
    cy.get(
      '[style="display: flex; justify-content: flex-end; margin-top: 16px;"] > .rt-reset > .rt-Text',
    ).click();
    cy.get('.file-upload__actions > :nth-child(3) > .rt-Text').click();

    cy.get('input[name="word-count-0"]').type('340');
    cy.wait(500);
    cy.get('.bid-request__step-change-button--next > .rt-Text').click();
    cy.get(':nth-child(2) > .bid-request__locale-remove').click();
    cy.wait(500);
    cy.get('.bid-request__step-change-button--next > .rt-Text').click();
    cy.get('tbody').click();
    cy.wait(500);
    cy.get(
      '[style="margin-top: 12px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap;"] > :nth-child(1) > .rt-Text',
    ).click();
    cy.get('.bid-request__step-change-button--next > .rt-Text').click();
    cy.get('.bid-request__step-change-button--next > .rt-Text').click();
    cy.get('.bid-request__summary-actions > .rt-reset > .rt-Text').click();
    /* ==== End Cypress Studio ==== */
  });
});
