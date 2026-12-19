import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class ShopHomePage extends BaseShopPage {
    protected readonly path = '/';

    // Selectors
    readonly navbar: Locator;
    readonly signupLoginLink: Locator;
    readonly productsLink: Locator;
    readonly cartLink: Locator;
    readonly logoutLink: Locator;
    readonly loggedInLabel: Locator;
    readonly featuredItemsHeading: Locator;
    readonly subscriptionHeading: Locator;
    readonly subscriptionInput: Locator;
    readonly subscribeButton: Locator;
    readonly subscriptionSuccess: Locator;

    constructor(page: Page) {
        super(page);
        this.navbar = page.locator('#header .navbar-nav');
        this.signupLoginLink = this.navbar.getByRole('link', { name: 'Signup / Login' });
        this.productsLink = this.navbar.getByRole('link', { name: 'Products' });
        this.cartLink = this.navbar.getByRole('link', { name: 'Cart' });
        this.logoutLink = this.navbar.getByRole('link', { name: 'Logout' });
        this.loggedInLabel = this.navbar.getByText('Logged in as');
        this.featuredItemsHeading = page.getByRole('heading', { name: 'Features Items' });
        this.subscriptionHeading = page.getByRole('heading', { name: 'Subscription' });
        // sic: the site spells it "susbscribe"
        this.subscriptionInput = page.locator('#susbscribe_email');
        this.subscribeButton = page.locator('#subscribe');
        this.subscriptionSuccess = page.locator('#success-subscribe .alert-success');
    }

    async goToSignupLogin(): Promise<void> {
        await this.signupLoginLink.click();
        await this.page.waitForURL('/login');
    }

    async goToProducts(): Promise<void> {
        await this.productsLink.click();
        await this.page.waitForURL('/products');
    }

    async scrollToSubscription(): Promise<void> {
        await this.subscriptionHeading.scrollIntoViewIfNeeded();
        await expect(this.subscriptionHeading).toBeInViewport();
    }

    async subscribe(email: string): Promise<void> {
        await this.subscriptionInput.fill(email);
        await this.subscribeButton.click();
    }

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL('/');
        await expect(this.featuredItemsHeading).toBeVisible();
    }

    async expectLoggedInAs(username: string): Promise<void> {
        await expect(this.loggedInLabel).toHaveText(`Logged in as ${username}`);
    }

    async expectSubscribed(): Promise<void> {
        await expect(this.subscriptionSuccess).toBeVisible();
        await expect(this.subscriptionSuccess).toHaveText('You have been successfully subscribed!');
    }

    async expectSubscriptionInputCleared(): Promise<void> {
        await expect(this.subscriptionInput).toHaveValue('');
    }
}
