import { test, expect } from '../fixtures/authFixture';
import { ClaimPage } from '../pages/ClaimPage';
test('Verify end to end motor claim submission',
    async ({ authenticatedPage: page }) => {

    await page.getByRole('button', {
        name: '+ New claim',
        exact: true
    }).click();

    await expect(page.getByRole('heading', {
        name: 'New motor claim'
    })).toBeVisible();

    // Remaining existing claim creation code
});