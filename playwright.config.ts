
import { defineConfig, devices } from '@playwright/test';

import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
const envPath = path.resolve(__dirname, '.env');
const result = dotenv.config({ path: envPath });

console.log('ENV FILE PATH:', envPath);
console.log('ENV FILE EXISTS:', fs.existsSync(envPath));
console.log('USERNAME LOADED:', Boolean(process.env.APP_USERNAME));
console.log('PASSWORD LOADED:', Boolean(process.env.APP_PASSWORD));
console.log('DOTENV ERROR:', result.error?.message ?? 'None');

export default defineConfig({

    testDir: './tests',

  fullyParallel: true,
workers: process.env.CI ? 2 : 4,

    retries: 0,

    timeout: 30000,

    expect: {
        timeout: 10000,
    },

    reporter: [
    ['list'],
    ['html', {
        open: 'never',
        outputFolder: 'playwright-report'
    }],
    ['json', {
        outputFile: 'reports/results.json'
    }]
],

    use: {
        baseURL: 'http://localhost:3000',

        headless: true,

        screenshot: 'only-on-failure',

        video: 'retain-on-failure',

        trace: 'retain-on-failure',

        actionTimeout: 10000,

        navigationTimeout: 30000,
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],

    webServer: {
    command: 'node server.mjs',

   cwd: path.resolve(__dirname, 'motorclaim-demo'),

    url: 'http://localhost:3000',

    reuseExistingServer: true,

    timeout: 60000,
},

});
