import { test, expect } from '../fixtures/authFixture';

test('Verify automatic login using custom fixture',
    async ({ authenticatedPage }) => {

    await expect(authenticatedPage.getByRole('heading', {
        name: 'Overview'
    })).toBeVisible();

    await expect(authenticatedPage.getByText(
        'Welcome back, Asha Demo'
    )).toBeVisible();

});