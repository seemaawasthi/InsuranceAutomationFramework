import { Locator, Page } from "@playwright/test";

export class ClaimPage {

    private readonly page: Page;
    private readonly newClaimButton: Locator;
    private readonly accidentNumber: Locator; 
    constructor(page: Page) {
        this.page = page;

        this.newClaimButton = page.getByRole('button', {
            name: '+ New claim',
            exact: true
        });

        this.accidentNumber = page.getByPlaceholder('ACC-DEMO-2001');
    }

    async openNewClaim() {
        await this.newClaimButton.click();
    }


    async enterAccidentNumber(accidentNumber: string) {
    await this.accidentNumber.fill(accidentNumber);
}
}