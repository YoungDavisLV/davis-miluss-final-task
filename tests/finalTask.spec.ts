import * as allure from 'allure-js-commons';
import { expect, registerAccountCleanup, test } from '../fixtures/authenticatedShopPage';
import { AccountCreationPage } from '../pages/automationExercise/AccountCreationPage';
import { CartPage } from '../pages/automationExercise/CartPage';
import { CheckoutPage } from '../pages/automationExercise/CheckoutPage';
import { PaymentConfirmationPage } from '../pages/automationExercise/PaymentConfirmationPage';
import { PaymentPage } from '../pages/automationExercise/PaymentPage';
import { ProductDetailPage } from '../pages/automationExercise/ProductDetailPage';
import { ProductsPage } from '../pages/automationExercise/ProductsPage';
import { ShopHomePage } from '../pages/automationExercise/ShopHomePage';
import { SignupLoginPage } from '../pages/automationExercise/SignupLoginPage';
import { generatePaymentCard, generateUser } from '../utils/generateUser';
import { matchesName, matchesNameOrCategory } from '../utils/searchMatch';

registerAccountCleanup();

test.describe('Shopping', () => {
  test('TC-SHOP-001 — Happy path: full shopping flow (register -> browse -> checkout)', async ({
    page,
    shopUser,
  }) => {
    await allure.epic('Shopping');
    await allure.feature('Checkout');
    await allure.story('Full E2E flow');
    await allure.severity('critical');

    const home = new ShopHomePage(page);
    const signupLogin = new SignupLoginPage(page);
    const accountCreation = new AccountCreationPage(page);
    const products = new ProductsPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);
    const payment = new PaymentPage(page);
    const confirmation = new PaymentConfirmationPage(page);

    await test.step('Register a new user', async () => {
      await home.open();
      await home.assertOnPage();
      await home.goToSignupLogin();
      await signupLogin.assertOnPage();
      await signupLogin.signup(shopUser.name, shopUser.email);
      await accountCreation.assertOnPage();
      await accountCreation.createAccount(shopUser);
      await accountCreation.assertAccountCreated();
      await accountCreation.continueToShop();
      await home.assertLoggedInAs(shopUser.name);
    });

    await test.step('Add the first product to the cart', async () => {
      await products.loadGridVia(() => home.goToProducts());
      await products.assertOnPage();
      const product = await products.getProduct(0);
      await products.addToCart(0);
      await products.viewCart();
      await cart.assertOnPage();
      await cart.assertProductRow(product);
    });

    await test.step('Check the delivery address and place the order', async () => {
      await cart.proceedToCheckout();
      await checkout.assertOnPage();
      await checkout.assertDeliveryAddress(shopUser);
      await checkout.placeOrder();
    });

    await test.step('Pay and see the order confirmation', async () => {
      await payment.assertOnPage();
      await payment.pay(generatePaymentCard(shopUser));
      await confirmation.assertOnPage();
      await confirmation.assertOrderPlaced();
      await confirmation.assertOrderReferenceShown();
    });
  });

  test('TC-SHOP-002 — Search: keyword search returns only matching products', async ({
    page,
    shopApi,
  }) => {
    await allure.epic('Shopping');
    await allure.feature('Product Search');
    await allure.story('Keyword search');
    await allure.severity('normal');

    const keyword = 'dress';
    const products = new ProductsPage(page);

    await products.open();
    await products.assertOnPage();
    await products.search(keyword);
    await products.assertSearchResultsShown();

    const { products: catalogue } = await shopApi.getProducts();
    const cards = await products.getAllProducts();
    const results = catalogue.filter(({ id }) => cards.some((card) => card.id === id));
    expect(results).toHaveLength(cards.length);

    const unrelated = results.filter((product) => !matchesNameOrCategory(product, keyword));
    expect(unrelated, `results unrelated to "${keyword}"`).toEqual([]);
    expect(cards.some(({ name }) => name.toLowerCase().includes(keyword))).toBe(true);

    test.info().annotations.push({
      type: 'matched by category only',
      description: results.filter((p) => !matchesName(p, keyword)).map((p) => p.name).join('; '),
    });
  });

  test('TC-SHOP-003 — Cart: adding multiple products updates the item count', async ({ page }) => {
    await allure.epic('Shopping');
    await allure.feature('Cart');
    await allure.story('Add multiple products');
    await allure.severity('normal');

    const products = new ProductsPage(page);
    const cart = new CartPage(page);

    await products.open();
    const first = await products.getProduct(0);
    const second = await products.getProduct(1);

    await products.addToCart(0);
    await products.continueShopping();
    await products.addToCart(1);
    await products.viewCart();

    await cart.assertOnPage();
    await cart.assertRowCount(2);
    await cart.assertProductRow(first);
    await cart.assertProductRow(second);
    await cart.assertCartTotal(first.price + second.price);
  });

  test('TC-SHOP-004 — Cart: removing a product updates the cart', async ({ page }) => {
    await allure.epic('Shopping');
    await allure.feature('Cart');
    await allure.story('Remove product');
    await allure.severity('normal');

    const pageErrors: Error[] = [];
    const products = new ProductsPage(page);
    const cart = new CartPage(page);

    await products.open();
    const first = await products.getProduct(0);
    const second = await products.getProduct(1);
    await products.addToCart(0);
    await products.continueShopping();
    await products.addToCart(1);
    await products.continueShopping();

    page.on('pageerror', (error) => pageErrors.push(error));
    await cart.open();
    await cart.assertRowCount(2);

    await test.step('Removing one of two products keeps the other', async () => {
      await cart.removeProduct(first.id);
      await cart.assertProductRemoved(first.id);
      await cart.assertProductRow(second);
      await cart.assertCartTotal(second.price);
    });

    await test.step('Removing the last product shows the empty-cart message', async () => {
      await cart.removeProduct(second.id);
      await cart.assertProductRemoved(second.id);
      await cart.assertEmpty();
    });

    await cart.assertOnPage();
    expect(pageErrors).toEqual([]);
  });

  test('TC-SHOP-005 — Product detail: product information page shows correct data', async ({
    page,
  }) => {
    await allure.epic('Shopping');
    await allure.feature('Product Detail');
    await allure.story('View product info');
    await allure.severity('minor');

    const products = new ProductsPage(page);
    const detail = new ProductDetailPage(page);

    await products.open();
    const product = await products.getProduct(0);
    await products.viewProduct(0);

    await detail.assertOnPage();
    await detail.assertAllFieldsPopulated();
    await expect(detail.name).toHaveText(product.name);
    await expect(detail.price).toHaveText(`Rs. ${product.price}`);
    await expect(detail.addToCartButton).toBeVisible();
  });
});

test.describe('API', () => {
  test('TC-SHOP-006 — API: GET /api/productsList returns a valid product list', async ({
    shopApi,
  }) => {
    await allure.epic('API');
    await allure.feature('Products API');
    await allure.story('List all products');
    await allure.severity('critical');

    const { responseCode, products } = await shopApi.getProducts();

    expect(responseCode).toBe(200);
    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeGreaterThan(0);

    for (const product of products) {
      expect(product).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          name: expect.stringMatching(/\S/),
          price: expect.stringMatching(/^Rs\. \d+$/),
          brand: expect.stringMatching(/\S/),
          category: expect.objectContaining({ category: expect.stringMatching(/\S/) }),
        }),
      );
    }

    const ids = products.map(({ id }) => id);
    expect(new Set(ids).size, 'product ids should be unique').toBe(ids.length);
  });

  test('TC-SHOP-007 — API: POST /api/searchProduct returns matching results', async ({
    shopApi,
  }) => {
    await allure.epic('API');
    await allure.feature('Products API');
    await allure.story('Search products');
    await allure.severity('normal');

    const keyword = 'top';
    const { responseCode, products } = await shopApi.searchProducts(keyword);

    expect(responseCode).toBe(200);
    expect(products.length).toBeGreaterThan(0);

    const unrelated = products.filter((product) => !matchesNameOrCategory(product, keyword));
    expect(unrelated, `results unrelated to "${keyword}"`).toEqual([]);
    expect(products.some((product) => matchesName(product, keyword))).toBe(true);

    test.info().annotations.push({
      type: 'matched by category only',
      description: products.filter((p) => !matchesName(p, keyword)).map((p) => p.name).join('; '),
    });
  });

  test('TC-SHOP-008 — API: POST /api/searchProduct with missing parameter returns 400', async ({
    shopApi,
  }) => {
    await allure.epic('API');
    await allure.feature('Products API');
    await allure.story('Missing parameter');
    await allure.severity('minor');

    const { responseCode, message } = await shopApi.searchProductsWithoutKeyword();

    expect(responseCode).toBe(400);
    expect(message).toMatch(/search_product parameter is missing/i);
  });
});

test.describe('Marketing', () => {
  test('TC-SHOP-009 — Subscription: subscribing from the footer shows a success message', async ({
    page,
  }) => {
    await allure.epic('Marketing');
    await allure.feature('Newsletter');
    await allure.story('Footer subscription');
    await allure.severity('minor');

    const home = new ShopHomePage(page);

    await home.open();
    await home.scrollToSubscription();
    await home.subscribe(generateUser().email);

    await home.assertSubscribed();
    await home.assertSubscriptionInputCleared();
  });
});

test.describe('Auth', () => {
  test('TC-SHOP-010 — Session: authenticated user is redirected away from the login page', async ({
    authenticatedShopPage,
    shopUser,
  }) => {
    await allure.epic('Auth');
    await allure.feature('Session');
    await allure.story('Redirect logged-in user');
    await allure.severity('minor');

    const home = new ShopHomePage(authenticatedShopPage);
    const signupLogin = new SignupLoginPage(authenticatedShopPage);

    await signupLogin.open();
    await authenticatedShopPage.waitForURL('/');

    await home.assertOnPage();
    await home.assertLoggedInAs(shopUser.name);
  });
});
