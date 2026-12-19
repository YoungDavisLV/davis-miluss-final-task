import { expect, type Locator, type Page } from '@playwright/test';
import { parsePrice } from '../../utils/price';
import { BaseShopPage } from './BaseShopPage';

export interface ProductSummary {
    id: number;
    name: string;
    price: number;
}

export class ProductsPage extends BaseShopPage {
    protected readonly path = '/products';

    // Selectors
    readonly allProductsHeading: Locator;
    readonly searchedProductsHeading: Locator;
    readonly searchInput: Locator;
    readonly searchButton: Locator;
    readonly productCards: Locator;
    readonly cartModal: Locator;
    readonly viewCartLink: Locator;
    readonly continueShoppingButton: Locator;

    constructor(page: Page) {
        super(page);
        this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
        this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
        this.searchInput = page.locator('#search_product');
        this.searchButton = page.locator('#submit_search');
        this.productCards = page.locator('.features_items .product-image-wrapper');
        this.cartModal = page.locator('#cartModal');
        this.viewCartLink = this.cartModal.getByRole('link', { name: 'View Cart' });
        this.continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' });
    }

    override async open(): Promise<void> {
        await this.loadGridVia(() => super.open());
    }

    async loadGridVia(action: () => Promise<void>): Promise<void> {
        const gridResponse = this.page.waitForResponse(
            (response) =>
                new URL(response.url()).pathname === '/products' && response.request().method() === 'GET',
        );
        await action();
        expect((await gridResponse).ok(), 'the product grid should load').toBe(true);
        await expect(this.productCards.first()).toBeVisible();
    }

    async search(keyword: string): Promise<void> {
        await this.searchInput.fill(keyword);
        await this.loadGridVia(async () => {
            await this.searchButton.click();
            await this.page.waitForURL((url) => url.searchParams.get('search') === keyword);
        });
    }

    async getProduct(index: number): Promise<ProductSummary> {
        const info = this.productCards.nth(index).locator('.productinfo');
        return {
            id: Number(await info.locator('.add-to-cart').getAttribute('data-product-id')),
            name: (await info.locator('p').innerText()).trim(),
            price: parsePrice(await info.getByRole('heading').innerText()),
        };
    }

    async getAllProducts(): Promise<ProductSummary[]> {
        const count = await this.productCards.count();
        return Promise.all(Array.from({ length: count }, (_, index) => this.getProduct(index)));
    }

    async addToCart(index: number): Promise<void> {
        const card = this.productCards.nth(index);
        await card.hover();
        await card.locator('.product-overlay .add-to-cart').click();
        await expect(this.cartModal).toBeVisible();
    }

    async continueShopping(): Promise<void> {
        await this.continueShoppingButton.click();
        await expect(this.cartModal).toBeHidden();
    }

    async viewCart(): Promise<void> {
        await this.viewCartLink.click();
        await this.page.waitForURL('/view_cart');
    }

    async viewProduct(index: number): Promise<void> {
        await this.productCards.nth(index).getByRole('link', { name: 'View Product' }).click();
        await this.page.waitForURL('**/product_details/*');
    }

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL('/products');
        await expect(this.allProductsHeading).toBeVisible();
    }

    async expectSearchResultsShown(): Promise<void> {
        await expect(this.searchedProductsHeading).toBeVisible();
        await expect(this.productCards).not.toHaveCount(0);
    }
}
