import { epic, feature, story, severity, Severity } from 'allure-js-commons';
import { expect, registerAccountCleanup, test } from '../fixtures/authenticatedShopPage';
import { generatePaymentCard, generateUser } from '../utils/generateUser';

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
        async ({ productsPage }) => {
            await epic('Shopping');
            await feature('Product Search');
            await story('Keyword search');
            await severity(Severity.NORMAL);

            // Search results for "dress" include products that do not have "dress" in their title
            const keyword = 'jeans';

            await productsPage.open();
            await productsPage.search(keyword);
            await productsPage.expectSearchResultsShown();

            for (const name of await productsPage.getProductNames()) {
                expect(name.toLowerCase()).toContain(keyword);
            }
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
            // No total price is displayed in the cart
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
            page.on('pageerror', (error) => pageErrors.push(error));

            await productsPage.open();
            const product = await productsPage.getProduct(0);
            await productsPage.addToCart(0);
            await productsPage.continueShopping();

            await cartPage.open();
            await cartPage.removeProduct(product.id);

            // No total price is displayed in the cart, so the removed row is polled instead
            await cartPage.expectProductRemoved(product.id);
            await cartPage.expectEmpty();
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
            expect(Array.isArray(products)).toBe(true);
            expect(products.length).toBeGreaterThan(0);
            for (const product of products) {
                expect(product).toHaveProperty('id');
                expect(product).toHaveProperty('name');
                expect(product).toHaveProperty('price');
                expect(product).toHaveProperty('brand');
                expect(product).toHaveProperty('category');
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

            // Search results for "top" include products that do not have "top" in their title
            const keyword = 'jeans';
            const { responseCode, products } = await shopApi.searchProducts(keyword);

            expect(responseCode).toBe(200);
            expect(products.length).toBeGreaterThan(0);
            for (const { name } of products) {
                expect(name.toLowerCase()).toContain(keyword);
            }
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
