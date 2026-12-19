import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class ProductDetailPage extends BaseShopPage {
    protected readonly path = '/product_details/1';

    // Selectors
    readonly details: Locator;
    readonly name: Locator;
    readonly category: Locator;
    readonly price: Locator;
    readonly availability: Locator;
    readonly condition: Locator;
    readonly brand: Locator;
    readonly addToCartButton: Locator;

    constructor(page: Page) {
        super(page);
        this.details = page.locator('.product-information');
        this.name = this.details.getByRole('heading');
        this.category = this.details.locator('p', { hasText: 'Category:' });
        this.price = this.details.locator('span > span');
        this.availability = this.details.locator('p', { hasText: 'Availability:' });
        this.condition = this.details.locator('p', { hasText: 'Condition:' });
        this.brand = this.details.locator('p', { hasText: 'Brand:' });
        this.addToCartButton = this.details.getByRole('button', { name: 'Add to cart' });
    }

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/product_details\/\d+$/);
        await expect(this.details).toBeVisible();
    }

    async expectAllFieldsPopulated(): Promise<void> {
        await expect(this.name).toBeVisible();
        await expect(this.name).toHaveText(/\S/);
        await expect(this.category).toHaveText(/Category:\s*\S+/);
        await expect(this.price).toHaveText(/\S/);
        await expect(this.availability).toHaveText(/Availability:\s*\S+/);
        await expect(this.condition).toHaveText(/Condition:\s*\S+/);
        await expect(this.brand).toHaveText(/Brand:\s*\S+/);
    }
}
