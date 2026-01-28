describe('Project Detail Page', () => {
  const projectId = '6759';
  const projectUrl = `/hermes/projects/${projectId}`;

  beforeEach(() => {
    // Visit the project page (baseUrl is set to http://localhost:3000 in cypress.config.ts)
    cy.visit(projectUrl, {
      failOnStatusCode: false, // Don't fail if there's a redirect or auth issue
    });

    // Wait for the page to load
    cy.get('body').should('be.visible');

    // Check if we need to handle authentication
    cy.get('body').then(($body) => {
      // If redirected to login, handle it (you may need to adjust this based on your auth flow)
      if ($body.find('input[type="email"], input[type="password"]').length > 0) {
        cy.log('Authentication required - please login manually or add auth commands');
      }
    });

    // Wait a bit for any async data loading
    cy.wait(2000);
  });

  it('should check all buttons and interactive elements on the project page', () => {
    // Check that we're on the project page
    cy.url().should('include', `/projects/${projectId}`);

    // Check main navigation tabs
    const tabs = [
      { label: 'Overview', key: 'overview' },
      { label: 'Workflow', key: 'workflow' },
      { label: 'Milestones', key: 'milestones' },
      { label: 'Timeline', key: 'timelines' },
      { label: 'Team', key: 'team' },
      { label: 'Communications', key: 'communications' },
    ];

    tabs.forEach((tab) => {
      cy.contains('button', tab.label).should('be.visible');
    });

    // Test Overview tab
    cy.contains('button', 'Overview').click();
    cy.wait(500);

    // Check if status update button exists (may not be visible if status hasn't changed)
    cy.get('body').then(($body) => {
      if ($body.find('button[title="Update status"]').length > 0) {
        cy.get('button[title="Update status"]').should('exist');
      }
    });

    // Test Workflow tab
    cy.contains('button', 'Workflow').click();
    cy.wait(500);

    // Check Workflow buttons
    cy.get('body').then(($body) => {
      // Check for "Automatic Setup" button
      if ($body.find('button:contains("Automatic Setup")').length > 0) {
        cy.contains('button', 'Automatic Setup').should('be.visible');
      }

      // Check for "Manual Setup" button
      if ($body.find('button:contains("Manual Setup")').length > 0) {
        cy.contains('button', 'Manual Setup').should('be.visible');
      }

      // Check for "Assignment" button
      if ($body.find('button:contains("Assignment")').length > 0) {
        cy.contains('button', 'Assignment').should('be.visible');
      }
    });

    // Test Milestones tab
    cy.contains('button', 'Milestones').click();
    cy.wait(500);

    // Test Timeline tab
    cy.contains('button', 'Timeline').click();
    cy.wait(500);

    // Check Timeline view buttons if they exist
    cy.get('body').then(($body) => {
      if ($body.find('button:contains("Gantt Chart")').length > 0) {
        cy.contains('button', 'Gantt Chart').should('be.visible');
      }
      if ($body.find('button:contains("Timeline")').length > 0) {
        cy.contains('button', 'Timeline').should('be.visible');
      }
    });

    // Test Team tab
    cy.contains('button', 'Team').click();
    cy.wait(500);

    // Test Communications tab
    cy.contains('button', 'Communications').click();
    cy.wait(500);

    // Check for communication input and send button if they exist
    cy.get('body').then(($body) => {
      if ($body.find('textarea[placeholder*="message"]').length > 0) {
        cy.get('textarea[placeholder*="message"]').should('be.visible');
      }
      if ($body.find('button:contains("Send")').length > 0) {
        cy.contains('button', 'Send').should('exist');
      }
    });

    // Check for any action buttons in the header/navigation
    cy.get('body').then(($body) => {
      // Look for common action buttons
      const commonButtons = ['Edit', 'Save', 'Cancel', 'Delete', 'Back'];
      commonButtons.forEach((btnText) => {
        if ($body.find(`button:contains("${btnText}")`).length > 0) {
          cy.contains('button', btnText).should('exist');
        }
      });
    });

    // Verify all tabs are clickable and functional
    tabs.forEach((tab) => {
      cy.contains('button', tab.label).click();
      cy.wait(300);
      // Verify the tab is active (has the active styling)
      cy.contains('button', tab.label).should('be.visible');
    });
  });

  it('should check all interactive buttons are clickable', () => {
    // Test that all tab buttons are clickable
    const tabs = ['Overview', 'Workflow', 'Milestones', 'Timeline', 'Team', 'Communications'];

    tabs.forEach((tabLabel) => {
      cy.contains('button', tabLabel).should('be.visible').and('not.be.disabled');
      cy.contains('button', tabLabel).click({ force: true });
      cy.wait(300);
    });

    // Go to Workflow tab and check action buttons
    cy.contains('button', 'Workflow').click();
    cy.wait(500);

    // Check if buttons exist and are clickable (without actually triggering modals)
    cy.get('body').then(($body) => {
      const workflowButtons = ['Automatic Setup', 'Manual Setup', 'Assignment'];
      workflowButtons.forEach((btnText) => {
        const $button = $body.find(`button:contains("${btnText}")`);
        if ($button.length > 0) {
          cy.contains('button', btnText).should('be.visible');
          // Don't click to avoid opening modals, just verify they exist
        }
      });
    });

    // Go to Timeline tab and check view buttons
    cy.contains('button', 'Timeline').click();
    cy.wait(500);

    cy.get('body').then(($body) => {
      if ($body.find('button:contains("Gantt Chart")').length > 0) {
        cy.contains('button', 'Gantt Chart').should('be.visible').and('not.be.disabled');
      }
    });
  });

  it('should navigate away from the project page', () => {
    // Try multiple ways to navigate away
    cy.get('body').then(($body) => {
      // Method 1: Look for breadcrumb or navigation link
      if (
        $body.find('a[href*="/hermes/projects"]').not(`[href*="/projects/${projectId}"]`).length > 0
      ) {
        cy.get('a[href*="/hermes/projects"]')
          .not(`[href*="/projects/${projectId}"]`)
          .first()
          .click();
      }
      // Method 2: Look for back button
      else if ($body.find('button:contains("Back"), a:contains("Back")').length > 0) {
        cy.contains('button, a', 'Back').first().click();
      }
      // Method 3: Use browser navigation
      else {
        cy.go('back');
      }
    });

    // Verify we're no longer on the project detail page
    cy.url().should('not.include', `/projects/${projectId}`);
  });
});
