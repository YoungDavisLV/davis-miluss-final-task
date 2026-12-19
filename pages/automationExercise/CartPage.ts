import { expect, type Locator, type Page } from '@playwright/test';
import { parsePrice } from '../../utils/price';
import { BaseShopPage } from './BaseShopPage';
import type { ProductSummary } from './ProductsPage';

export class CartPage extends BaseShopPage {
    protected readonly path = '/view_cart';

    // Selectors
    readonly breadcrumb: Locator;
    readonly productRows: Locator;
    readonly lineTotals: Locator;
    readonly emptyCartMessage: Locator;
    readonly proceedToCheckoutButton: Locator;

    constructor(page: Page) {
        super(page);
        this.breadcrumb = page.locator('.breadcrumb .active');
        this.productRows = page.locator('#cart_info_table tbody tr');
        this.lineTotals = this.productRows.locator('.cart_total_price');
        this.emptyCartMessage = page.locator('#empty_cart');
        this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    }

    row(productId: number): Locator {
        return this.page.locator(`#product-${productId}`);
    }

    async getCartTotal(): Promise<number> {
        const labels = await this.lineTotals.allInnerTexts();
        return labels.reduce((sum, label) => sum + parsePrice(label), 0);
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
        await expect(this.breadcrumb).toHaveText('Shopping Cart');
    }

    async expectRowCount(count: number): Promise<void> {
        await expect(this.productRows).toHaveCount(count);
    }

    async expectProductRow(product: ProductSummary, quantity = 1): Promise<void> {
        const row = this.row(product.id);
        await expect(row.getByRole('heading')).toHaveText(product.name);
        await expect(row.locator('.cart_price')).toHaveText(`Rs. ${product.price}`);
        await expect(row.locator('.cart_quantity')).toHaveText(String(quantity));
        await expect(row.locator('.cart_total')).toHaveText(`Rs. ${product.price * quantity}`);
    }

    async expectCartTotal(expected: number): Promise<void> {
        await expect.poll(() => this.getCartTotal(), { message: 'cart total' }).toBe(expected);
    }

    async expectProductRemoved(productId: number): Promise<void> {
        await expect(this.row(productId)).toHaveCount(0);
    }

    async expectEmpty(): Promise<void> {
        await this.expectRowCount(0);
        await expect(this.emptyCartMessage).toBeVisible();
        await expect(this.emptyCartMessage).toContainText('Cart is empty!');
    }
}
