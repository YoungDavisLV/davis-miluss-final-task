import { expect, type Locator, type Page } from '@playwright/test';
import type { PaymentCard } from '../../utils/generateUser';
import { BaseShopPage } from './BaseShopPage';

export class PaymentPage extends BaseShopPage {
    protected readonly path = '/payment';

    // Selectors
    readonly nameOnCardInput: Locator;
    readonly cardNumberInput: Locator;
    readonly cvcInput: Locator;
    readonly expiryMonthInput: Locator;
    readonly expiryYearInput: Locator;
    readonly payButton: Locator;

    constructor(page: Page) {
        super(page);
        this.nameOnCardInput = page.locator('[data-qa="name-on-card"]');
        this.cardNumberInput = page.locator('[data-qa="card-number"]');
        this.cvcInput = page.locator('[data-qa="cvc"]');
        this.expiryMonthInput = page.locator('[data-qa="expiry-month"]');
        this.expiryYearInput = page.locator('[data-qa="expiry-year"]');
        this.payButton = page.getByRole('button', { name: 'Pay and Confirm Order' });
    }

    async pay(card: PaymentCard): Promise<void> {
        await this.nameOnCardInput.fill(card.nameOnCard);
        await this.cardNumberInput.fill(card.number);
        await this.cvcInput.fill(card.cvc);
        await this.expiryMonthInput.fill(card.expiryMonth);
        await this.expiryYearInput.fill(card.expiryYear);
        await this.payButton.click();
        await this.page.waitForURL('**/payment_done/*');
    }

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL('/payment');
        await expect(this.payButton).toBeVisible();
    }
}
