import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class PaymentConfirmationPage extends BaseShopPage {
    protected readonly path = '/payment_done';

    // Selectors
    readonly orderPlacedHeading: Locator;

    constructor(page: Page) {
        super(page);
        this.orderPlacedHeading = page.locator('[data-qa="order-placed"]');
    }

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/payment_done\/\d+$/);
    }

    async expectOrderPlaced(): Promise<void> {
        await expect(this.orderPlacedHeading).toBeVisible();
        await expect(this.orderPlacedHeading).toHaveText('Order Placed!');
    }
}
