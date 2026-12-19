import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class PaymentConfirmationPage extends BaseShopPage {
  protected readonly path = '/payment_done';

  readonly orderPlacedHeading: Locator;
  readonly confirmationText: Locator;
  readonly downloadInvoiceLink: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.orderPlacedHeading = page.locator('[data-qa="order-placed"]');
    this.confirmationText = page.getByText('Your order has been confirmed!');
    this.downloadInvoiceLink = page.getByRole('link', { name: 'Download Invoice' });
    this.continueButton = page.locator('[data-qa="continue-button"]');
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/payment_done\/\d+$/);
  }

  async assertOrderPlaced(): Promise<void> {
    await expect(this.orderPlacedHeading).toBeVisible();
    await expect(this.orderPlacedHeading).toHaveText('Order Placed!');
    await expect(this.confirmationText).toBeVisible();
  }

  async assertOrderReferenceShown(): Promise<void> {
    const reference = new URL(this.page.url()).pathname.split('/').pop();
    expect(reference).toMatch(/^\d+$/);
    await expect(this.downloadInvoiceLink).toBeVisible();
    await expect(this.downloadInvoiceLink).toHaveAttribute('href', `/download_invoice/${reference}`);
  }
}
