import { epic, feature, story, severity, Severity } from 'allure-js-commons';
import { expect, registerAccountCleanup, test } from '../fixtures/authenticatedShopPage';
import { generatePaymentCard, generateUser } from '../utils/generateUser';
import { matchesName, matchesNameOrCategory } from '../utils/searchMatch';

registerAccountCleanup();

test.describe('Shopping', () => {
    test(
        'TC-SHOP-001 — Happy path: full shopping flow (register -> browse -> checkout)',
        { tag: ['@smoke', '@ui', '@checkout'] },
        async ({
            page,
            shopUser,
            shopHomePage,
            signupLoginPage,
            accountCreationPage,
            productsPage,
            cartPage,
            checkoutPage,
            paymentPage,
            paymentConfirmationPage,
        }) => {
            await epic('Shopping');
            await feature('Checkout');
            await story('Full E2E flow');
            await severity(Severity.CRITICAL);

            await shopHomePage.open();
            await shopHomePage.goToSignupLogin();
            await signupLoginPage.signup(shopUser.name, shopUser.email);
            await accountCreationPage.createAccount(shopUser);
            await accountCreationPage.expectAccountCreated();
            await accountCreationPage.continueToShop();
            await shopHomePage.expectLoggedInAs(shopUser.name);

            await productsPage.loadGridVia(() => shopHomePage.goToProducts());
            await productsPage.addToCart(0);
            await productsPage.viewCart();
            await cartPage.proceedToCheckout();
            await checkoutPage.expectDeliveryAddress(shopUser);
            await checkoutPage.placeOrder();
            await paymentPage.pay(generatePaymentCard(shopUser));

            await paymentConfirmationPage.expectOrderPlaced();
            await expect(page).toHaveURL(/\/payment_done\//);
            // No Order ID is shown on the confirmation page
        },
    );

    test(
        'TC-SHOP-002 — Search: keyword search returns only matching products',
        { tag: ['@smoke', '@ui', '@search'] },
        async ({ productsPage, shopApi }) => {
            await epic('Shopping');
            await feature('Product Search');
            await story('Keyword search');
            await severity(Severity.NORMAL);

            const keyword = 'dress';

            await productsPage.open();
            await productsPage.search(keyword);
            await productsPage.expectSearchResultsShown();

            const { products: catalogue } = await shopApi.getProducts();
            const cards = await productsPage.getAllProducts();
            const results = catalogue.filter(({ id }) => cards.some((card) => card.id === id));

            expect(results).toHaveLength(cards.length);
            expect(results.filter((product) => !matchesNameOrCategory(product, keyword))).toEqual([]);
            expect(results.some((product) => matchesName(product, keyword))).toBe(true);
        },
    );

    test(
        'TC-SHOP-003 — Cart: adding multiple products updates the item count',
        { tag: ['@smoke', '@ui', '@cart'] },
        async ({ productsPage, cartPage }) => {
            await epic('Shopping');
            await feature('Cart');
            await story('Add multiple products');
            await severity(Severity.NORMAL);

            await productsPage.open();
            const first = await productsPage.getProduct(0);
            const second = await productsPage.getProduct(1);

            await productsPage.addToCart(0);
            await productsPage.continueShopping();
            await productsPage.addToCart(1);
            await productsPage.viewCart();

            await cartPage.expectRowCount(2);
            await cartPage.expectProductRow(first);
            await cartPage.expectProductRow(second);
            await cartPage.expectCartTotal(first.price + second.price);
        },
    );

    test(
        'TC-SHOP-004 — Cart: removing a product updates the cart',
        { tag: ['@smoke', '@ui', '@cart'] },
        async ({ page, productsPage, cartPage }) => {
            await epic('Shopping');
            await feature('Cart');
            await story('Remove product');
            await severity(Severity.NORMAL);

            const pageErrors: Error[] = [];

            await productsPage.open();
            const first = await productsPage.getProduct(0);
            const second = await productsPage.getProduct(1);
            await productsPage.addToCart(0);
            await productsPage.continueShopping();
            await productsPage.addToCart(1);
            await productsPage.continueShopping();

            page.on('pageerror', (error) => pageErrors.push(error));
            await cartPage.open();

            await test.step('Remove one of two products', async () => {
                await cartPage.removeProduct(first.id);
                await cartPage.expectProductRemoved(first.id);
                await cartPage.expectProductRow(second);
                await cartPage.expectCartTotal(second.price);
            });

            await test.step('Remove the last product', async () => {
                await cartPage.removeProduct(second.id);
                await cartPage.expectProductRemoved(second.id);
                await cartPage.expectEmpty();
            });

            await cartPage.assertOnPage();
            expect(pageErrors).toEqual([]);
        },
    );

    test(
        'TC-SHOP-005 — Product detail: product information page shows correct data',
        { tag: ['@regression', '@ui', '@product'] },
        async ({ productsPage, productDetailPage }) => {
            await epic('Shopping');
            await feature('Product Detail');
            await story('View product info');
            await severity(Severity.MINOR);

            await productsPage.open();
            await productsPage.viewProduct(0);

            await productDetailPage.assertOnPage();
            await productDetailPage.expectAllFieldsPopulated();
            await expect(productDetailPage.addToCartButton).toBeVisible();
        },
    );
});

test.describe('API', () => {
    test(
        'TC-SHOP-006 — API: GET /api/productsList returns a valid product list',
        { tag: ['@smoke', '@api'] },
        async ({ shopApi }) => {
            await epic('API');
            await feature('Products API');
            await story('List all products');
            await severity(Severity.CRITICAL);

            const { responseCode, products } = await shopApi.getProducts();

            expect(responseCode).toBe(200);
            expect(products.length).toBeGreaterThan(0);
            for (const product of products) {
                expect(product).toEqual(
                    expect.objectContaining({
                        id: expect.any(Number),
                        name: expect.any(String),
                        price: expect.any(String),
                        brand: expect.any(String),
                        category: expect.any(Object),
                    }),
                );
            }

            const ids = products.map(({ id }) => id);
            expect(new Set(ids).size).toBe(ids.length);
        },
    );

    test(
        'TC-SHOP-007 — API: POST /api/searchProduct returns matching results',
        { tag: ['@smoke', '@api', '@search'] },
        async ({ shopApi }) => {
            await epic('API');
            await feature('Products API');
            await story('Search products');
            await severity(Severity.NORMAL);

            const keyword = 'top';
            const { responseCode, products } = await shopApi.searchProducts(keyword);

            expect(responseCode).toBe(200);
            expect(products.length).toBeGreaterThan(0);
            expect(products.filter((product) => !matchesNameOrCategory(product, keyword))).toEqual([]);
            expect(products.some((product) => matchesName(product, keyword))).toBe(true);
        },
    );

    test(
        'TC-SHOP-008 — API: POST /api/searchProduct with missing parameter returns 400',
        { tag: ['@regression', '@api', '@search'] },
        async ({ shopApi }) => {
            await epic('API');
            await feature('Products API');
            await story('Missing parameter');
            await severity(Severity.MINOR);

            const { responseCode, message } = await shopApi.searchProductsWithoutKeyword();

            expect(responseCode).toBe(400);
            expect(message).toContain('search_product parameter is missing');
        },
    );
});

test.describe('Marketing', () => {
    test(
        'TC-SHOP-009 — Subscription: subscribing from the footer shows a success message',
        { tag: ['@regression', '@ui', '@newsletter'] },
        async ({ shopHomePage }) => {
            await epic('Marketing');
            await feature('Newsletter');
            await story('Footer subscription');
            await severity(Severity.MINOR);

            await shopHomePage.open();
            await shopHomePage.scrollToSubscription();
            await shopHomePage.subscribe(generateUser().email);

            await shopHomePage.expectSubscribed();
            await shopHomePage.expectSubscriptionInputCleared();
        },
    );
});

test.describe('Auth', () => {
    test(
        'TC-SHOP-010 — Session: authenticated user is redirected away from the login page',
        { tag: ['@regression', '@ui', '@auth'] },
        async ({ authenticatedShopPage, shopUser, shopHomePage, signupLoginPage }) => {
            await epic('Auth');
            await feature('Session');
            await story('Redirect logged-in user');
            await severity(Severity.MINOR);

            await signupLoginPage.open();
            await authenticatedShopPage.waitForURL('/');

            await shopHomePage.assertOnPage();
            await shopHomePage.expectLoggedInAs(shopUser.name);
        },
    );
});
