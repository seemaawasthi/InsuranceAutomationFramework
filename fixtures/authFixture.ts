import { test as base, expect, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

type AuthFixtures = {
    authenticatedPage: Page;
};

export const test = base.extend<AuthFixtures>({

    authenticatedPage: async ({ page }, use) => {

        const username = process.env.APP_USERNAME;
        const password = process.env.APP_PASSWORD;

        if (!username || !password) {
            throw new Error('Login credentials are missing');
        }

        const loginPage = new LoginPage(page);

        await loginPage.navigate();

        await loginPage.login(username, password);

        await expect(page.getByRole('heading', {
            name: 'Overview'
        })).toBeVisible();

        await use(page);
    }
});

export { expect };