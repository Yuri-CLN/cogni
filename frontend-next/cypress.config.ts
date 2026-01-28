import { defineConfig } from 'cypress';
import * as path from 'path';

export default defineConfig({
  video: true,
  screenshotsFolder: 'cypress/screenshots',
  videosFolder: 'cypress/videos',
  defaultCommandTimeout: 10000,
  e2e: {
    baseUrl: 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.{ts,tsx,js,jsx}',
    env: {
      apiUrl: 'http://localhost:8000',
    },
    supportFile: path.resolve('cypress/support/e2e.ts'),
    setupNodeEvents(on, config) {
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'chromium' && browser.name !== 'electron') {
          launchOptions.args.push('--disable-web-security');
          launchOptions.args.push('--disable-features=IsolateOrigins,site-per-process');
        }
        return launchOptions;
      });

      on('task', {
        log(message: string) {
          console.log(message);
          return null;
        },
      });

      return config;
    },
  },
});

