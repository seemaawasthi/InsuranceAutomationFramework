import { Page, Locator } from '@playwright/test';

export class LoginPage {

    readonly page: Page;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;

    constructor(page: Page) {

        this.page = page;

        this.emailInput = page.getByRole('textbox', {
            name: 'Email address'
        });

        this.passwordInput = page.getByLabel('Password');

        this.loginButton = page.locator("button[type='submit']");
    }

    async navigate() {
        return await this.page.goto('/');
    }

    async login(email: string, password: string) {

        await this.emailInput.fill(email);

        await this.passwordInput.fill(password);

        await this.loginButton.click();
    }
}