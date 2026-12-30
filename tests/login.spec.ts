import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import loginData from '../testdata/loginData.json';

test.describe('Login Module', () => {

    test('Verify application accessibility', async ({ page }) => {

        const loginPage = new LoginPage(page);

        const response = await loginPage.navigate();

        expect(response?.status()).toBe(200);

        await expect(page).toHaveTitle(
            'MotorClaim | Insurance workspace'
        );

        await expect(page).toHaveURL('/');

    });

    for (const data of loginData) {

        test(`${data.testId} - ${data.scenario}`, async ({ page }) => {

            const email = data.email === 'VALID_EMAIL'
                ? process.env.APP_USERNAME
                : data.email;

            const password = data.password === 'VALID_PASSWORD'
                ? process.env.APP_PASSWORD
                : data.password;

            if (email === undefined || password === undefined) {
                throw new Error('Login credentials are missing');
            }

            const loginPage = new LoginPage(page);

            await loginPage.navigate();

            await loginPage.login(email, password);

            if (data.expectedResult === 'success') {

                await expect(page.getByRole('heading', {
                    name: 'Overview'
                })).toBeVisible();

                await expect(page.getByText(
                    'Welcome back, Asha Demo'
                )).toBeVisible();

            } else {

                await expect(page.getByLabel('Password'))
                    .toBeVisible();

                await expect(page.getByRole('heading', {
                    name: 'Overview'
                })).not.toBeVisible();

            }

        });

    }

});