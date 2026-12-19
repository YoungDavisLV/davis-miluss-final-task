import type { Page } from '@playwright/test';

export abstract class BaseShopPage {
    protected abstract readonly path: string;

    constructor(readonly page: Page) {}

    async open(): Promise<void> {
        await this.page.goto(this.path);
    }

    abstract assertOnPage(): Promise<void>;
}
