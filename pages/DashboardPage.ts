import { Page, Locator, expect } from '@playwright/test';

export class DashboardPage {

    readonly page: Page;
    readonly overviewHeading: Locator;
    readonly welcomeMessage: Locator;
    readonly newClaimButton: Locator

}