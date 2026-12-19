import { test as base } from '@playwright/test';
import { generateUser, type ShopUser } from '../utils/generateUser';
import { ShopApiClient } from '../utils/shopApiClient';

type BaseFixtures = {
    shopApi: ShopApiClient;
    generatedUsers: ShopUser[];
    shopUser: ShopUser;
};

const AD_HOSTS =
    /^https?:\/\/([^/]+\.)?(googlesyndication|doubleclick|googleadservices|adtrafficquality|fundingchoicesmessages\.google)\./;

export const test = base.extend<BaseFixtures>({
    // ads overlap buttons and make clicks flaky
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
});
