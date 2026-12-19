import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class PaymentConfirmationPage extends BaseShopPage {
  protected readonly path = '/payment_done';

  readonly orderPlacedHeading: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.orderPlacedHeading = page.locator('[data-qa="order-placed"]');
    this.continueButton = page.locator('[data-qa="continue-button"]');
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/payment_done\/\d+$/);
  }

  async assertOrderPlaced(): Promise<void> {
    await expect(this.orderPlacedHeading).toBeVisible();
    await expect(this.orderPlacedHeading).toHaveText('Order Placed!');
  }
}
