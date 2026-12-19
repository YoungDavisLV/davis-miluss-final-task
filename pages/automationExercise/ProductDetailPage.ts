import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class ProductDetailPage extends BaseShopPage {
    protected readonly path: string;

    // Selectors
    readonly details: Locator;
    readonly name: Locator;
    readonly category: Locator;
    readonly price: Locator;
    readonly availability: Locator;
    readonly condition: Locator;
    readonly brand: Locator;
    readonly quantityInput: Locator;
    readonly addToCartButton: Locator;
    readonly cartModal: Locator;

    constructor(page: Page, productId = 1) {
        super(page);
        this.path = `/product_details/${productId}`;
        this.details = page.locator('.product-information');
        this.name = this.details.getByRole('heading');
        this.category = this.details.locator('p', { hasText: 'Category:' });
        this.price = this.details.locator('span > span');
        this.availability = this.details.locator('p', { hasText: 'Availability:' });
        this.condition = this.details.locator('p', { hasText: 'Condition:' });
        this.brand = this.details.locator('p', { hasText: 'Brand:' });
        this.quantityInput = page.locator('#quantity');
        this.addToCartButton = this.details.getByRole('button', { name: 'Add to cart' });
        this.cartModal = page.locator('#cartModal');
    }

    async addToCart(quantity = 1): Promise<void> {
        await this.quantityInput.fill(String(quantity));
        await this.addToCartButton.click();
        await expect(this.cartModal).toBeVisible();
    }

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/product_details\/\d+$/);
        await expect(this.details).toBeVisible();
    }

    async expectAllFieldsPopulated(): Promise<void> {
        await expect(this.name).toBeVisible();
        await expect(this.name).toHaveText(/\S/);
        await expect(this.category).toBeVisible();
        await expect(this.category).toHaveText(/Category:\s*\S+/);
        await expect(this.price).toBeVisible();
        await expect(this.price).toHaveText(/Rs\.\s*\d+/);
        await expect(this.availability).toBeVisible();
        await expect(this.availability).toHaveText(/Availability:\s*\S+/);
        await expect(this.condition).toBeVisible();
        await expect(this.condition).toHaveText(/Condition:\s*\S+/);
        await expect(this.brand).toBeVisible();
        await expect(this.brand).toHaveText(/Brand:\s*\S+/);
    }
}
