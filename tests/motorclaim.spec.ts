
import { test, expect } from '../fixtures/authFixture';
import { ClaimPage } from '../pages/ClaimPage';

test('Verify end to end motor claim submission',
    async ({ authenticatedPage: page }) => {

//const response = await page.goto('/')

//expect (response?.status()).toBe(200);

//await expect(page).toHaveTitle("MotorClaim | Insurance workspace")

//await expect (page).toHaveURL('/')

//await page.getByRole('textbox',{name:'Email address'}).fill('demo@motorclaim.test')
 //await page.getByLabel('Password').fill('Demo@123');
//await page.locator("button[type='submit']").click()
const claimPage = new ClaimPage(page);
await expect(
        page.getByRole('heading', { name: 'Overview' })
    ).toBeVisible();

await claimPage.openNewClaim();
const accidentNumber = `ACC-DEMO-${Date.now()}`;

await claimPage.enterAccidentNumber(accidentNumber);

await expect(
    page.getByRole('heading', { name: 'New motor claim' })
).toBeVisible();








});




