import { expect, type Locator, type Page } from '@playwright/test';
import type { ShopUser } from '../../utils/generateUser';
import { BaseShopPage } from './BaseShopPage';

export class CheckoutPage extends BaseShopPage {
    protected readonly path = '/checkout';

    // Selectors
    readonly addressHeading: Locator;
    readonly deliveryAddress: Locator;
    readonly billingAddress: Locator;
    readonly commentInput: Locator;
    readonly placeOrderButton: Locator;

    constructor(page: Page) {
        super(page);
        this.addressHeading = page.getByRole('heading', { name: 'Address Details' });
        this.deliveryAddress = page.locator('#address_delivery');
        this.billingAddress = page.locator('#address_invoice');
        this.commentInput = page.locator('#ordermsg textarea');
        this.placeOrderButton = page.getByRole('link', { name: 'Place Order' });
    }

    async addComment(comment: string): Promise<void> {
        await this.commentInput.fill(comment);
    }

    async placeOrder(): Promise<void> {
        await this.placeOrderButton.click();
        await this.page.waitForURL('/payment');
    }

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL('/checkout');
        await expect(this.addressHeading).toBeVisible();
    }

    async expectDeliveryAddress(user: ShopUser): Promise<void> {
        await expect(this.deliveryAddress.getByRole('listitem')).toHaveText([
            'Your delivery address',
            `${user.title}. ${user.firstName} ${user.lastName}`,
            user.company,
            user.address1,
            user.address2,
            `${user.city} ${user.state} ${user.zipcode}`,
            user.country,
            user.mobileNumber,
        ]);
    }
}
