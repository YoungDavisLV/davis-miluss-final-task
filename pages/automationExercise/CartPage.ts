import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import type { ProductSummary } from './ProductsPage';

export class CartPage extends BaseShopPage {
    protected readonly path = '/view_cart';

    // Selectors
    readonly productRows: Locator;
    readonly emptyCartMessage: Locator;
    readonly proceedToCheckoutButton: Locator;

    constructor(page: Page) {
        super(page);
        this.productRows = page.locator('#cart_info_table tbody tr');
        this.emptyCartMessage = page.locator('#empty_cart');
        this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    }

    row(productId: number): Locator {
        return this.page.locator(`#product-${productId}`);
    }

    async removeProduct(productId: number): Promise<void> {
        await this.row(productId).locator('.cart_quantity_delete').click();
    }

    async proceedToCheckout(): Promise<void> {
        await this.proceedToCheckoutButton.click();
        await this.page.waitForURL('/checkout');
    }

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL('/view_cart');
    }

    async expectRowCount(count: number): Promise<void> {
        await expect(this.productRows).toHaveCount(count);
    }

    async expectProductRow(product: ProductSummary): Promise<void> {
        const row = this.row(product.id);
        await expect(row.getByRole('heading')).toHaveText(product.name);
        await expect(row.locator('.cart_price')).toHaveText(product.price);
        await expect(row.locator('.cart_quantity')).toHaveText('1');
        await expect(row.locator('.cart_total')).toHaveText(product.price);
    }

    async expectProductRemoved(productId: number): Promise<void> {
        await expect.poll(() => this.row(productId).count()).toBe(0);
    }

    async expectEmpty(): Promise<void> {
        await expect(this.emptyCartMessage).toBeVisible();
        await expect(this.emptyCartMessage).toContainText('Cart is empty!');
    }
}
