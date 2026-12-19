import { test as base } from './base.fixture';
import { ShopHomePage } from '../pages/automationExercise/ShopHomePage';
import { SignupLoginPage } from '../pages/automationExercise/SignupLoginPage';
import { AccountCreationPage } from '../pages/automationExercise/AccountCreationPage';
import { ProductsPage } from '../pages/automationExercise/ProductsPage';
import { ProductDetailPage } from '../pages/automationExercise/ProductDetailPage';
import { CartPage } from '../pages/automationExercise/CartPage';
import { CheckoutPage } from '../pages/automationExercise/CheckoutPage';
import { PaymentPage } from '../pages/automationExercise/PaymentPage';
import { PaymentConfirmationPage } from '../pages/automationExercise/PaymentConfirmationPage';

type PageObjects = {
    shopHomePage: ShopHomePage;
    signupLoginPage: SignupLoginPage;
    accountCreationPage: AccountCreationPage;
    productsPage: ProductsPage;
    productDetailPage: ProductDetailPage;
    cartPage: CartPage;
    checkoutPage: CheckoutPage;
    paymentPage: PaymentPage;
    paymentConfirmationPage: PaymentConfirmationPage;
};

export const test = base.extend<PageObjects>({
    shopHomePage: async ({ page }, use) => {
        await use(new ShopHomePage(page));
    },
    signupLoginPage: async ({ page }, use) => {
        await use(new SignupLoginPage(page));
    },
    accountCreationPage: async ({ page }, use) => {
        await use(new AccountCreationPage(page));
    },
    productsPage: async ({ page }, use) => {
        await use(new ProductsPage(page));
    },
    productDetailPage: async ({ page }, use) => {
        await use(new ProductDetailPage(page));
    },
    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },
    checkoutPage: async ({ page }, use) => {
        await use(new CheckoutPage(page));
    },
    paymentPage: async ({ page }, use) => {
        await use(new PaymentPage(page));
    },
    paymentConfirmationPage: async ({ page }, use) => {
        await use(new PaymentConfirmationPage(page));
    },
});
