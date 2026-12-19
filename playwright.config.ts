import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: 2,
    workers: 2,
    reporter: [['list'], ['html', { open: 'never' }], ['allure-playwright', { resultsDir: 'allure-results' }]],
    projects: [
        {
            name: 'automation-exercise',
            use: {
                ...devices['Desktop Chrome'],
                baseURL: 'https://automationexercise.com',
            },
            testMatch: '**/finalTask.spec.ts',
        },
    ],
});
