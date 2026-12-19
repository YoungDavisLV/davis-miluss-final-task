import { expect, type Page } from '@playwright/test';
import { test as base } from './pages.fixture';

type AuthenticatedFixtures = {
    authenticatedShopPage: Page;
};

export const test = base.extend<AuthenticatedFixtures>({
    authenticatedShopPage: async ({ page, shopUser, shopHomePage, signupLoginPage, accountCreationPage }, use) => {
        await signupLoginPage.open();
        await signupLoginPage.signup(shopUser.name, shopUser.email);
        await accountCreationPage.createAccount(shopUser);
        await accountCreationPage.expectAccountCreated();
        await accountCreationPage.continueToShop();
        await shopHomePage.expectLoggedInAs(shopUser.name);
        await use(page);
    },
});

export function registerAccountCleanup(): void {
    test.afterEach('Delete accounts created by the test', async ({ generatedUsers, shopApi }) => {
        for (const { email, password } of generatedUsers) {
            if (await shopApi.verifyLogin(email, password)) {
                await shopApi.deleteAccount(email, password);
            }
        }
    });
}

export { expect };
