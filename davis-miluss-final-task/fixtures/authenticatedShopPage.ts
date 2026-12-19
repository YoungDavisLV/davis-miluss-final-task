import { test as base, expect, type Page } from '@playwright/test';
import { AccountCreationPage } from '../pages/automationExercise/AccountCreationPage';
import { ShopHomePage } from '../pages/automationExercise/ShopHomePage';
import { SignupLoginPage } from '../pages/automationExercise/SignupLoginPage';
import { generateUser, type ShopUser } from '../utils/generateUser';
import { ShopApiClient } from '../utils/shopApiClient';

interface ShopFixtures {
  shopApi: ShopApiClient;
  generatedUsers: ShopUser[];
  shopUser: ShopUser;
  authenticatedShopPage: Page;
}

// ads overlap buttons and make clicks flaky
const AD_HOSTS =
  /^https?:\/\/([^/]+\.)?(googlesyndication|doubleclick|googleadservices|adtrafficquality|fundingchoicesmessages\.google)\./;

export const test = base.extend<ShopFixtures>({
  page: async ({ page }, use) => {
    await page.route(AD_HOSTS, (route) => route.abort());
    await use(page);
  },

  shopApi: async ({ request }, use) => {
    await use(new ShopApiClient(request));
  },

  generatedUsers: async ({}, use) => {
    await use([]);
  },

  shopUser: async ({ generatedUsers }, use) => {
    const user = generateUser();
    generatedUsers.push(user);
    await use(user);
  },

  authenticatedShopPage: async ({ page, shopUser }, use) => {
    const home = new ShopHomePage(page);
    const signupLogin = new SignupLoginPage(page);
    const accountCreation = new AccountCreationPage(page);

    await signupLogin.open();
    await signupLogin.signup(shopUser.name, shopUser.email);
    await accountCreation.assertOnPage();
    await accountCreation.createAccount(shopUser);
    await accountCreation.assertAccountCreated();
    await accountCreation.continueToShop();
    await home.assertLoggedInAs(shopUser.name);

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
