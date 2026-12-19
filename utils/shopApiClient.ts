import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ShopUser } from './generateUser';

export interface Product {
    id: number;
    name: string;
    price: string;
    brand: string;
    category: {
        usertype: { usertype: string };
        category: string;
    };
}

export interface ProductsResponse {
    responseCode: number;
    products: Product[];
}

export interface MessageResponse {
    responseCode: number;
    message: string;
}

export class ShopApiClient {
    constructor(
        private readonly request: APIRequestContext,
        private readonly baseUrl = 'https://automationexercise.com/api',
    ) {}

    async getProducts(): Promise<ProductsResponse> {
        return this.parse<ProductsResponse>(await this.request.get(`${this.baseUrl}/productsList`));
    }

    async searchProducts(keyword: string): Promise<ProductsResponse> {
        return this.parse<ProductsResponse>(
            await this.request.post(`${this.baseUrl}/searchProduct`, { form: { search_product: keyword } }),
        );
    }

    async searchProductsWithoutKeyword(): Promise<MessageResponse> {
        return this.parse<MessageResponse>(await this.request.post(`${this.baseUrl}/searchProduct`));
    }

    async createAccount(user: ShopUser): Promise<void> {
        const response = await this.request.post(`${this.baseUrl}/createAccount`, {
            form: {
                name: user.name,
                email: user.email,
                password: user.password,
                title: user.title,
                birth_date: user.birthDay,
                birth_month: user.birthMonth,
                birth_year: user.birthYear,
                firstname: user.firstName,
                lastname: user.lastName,
                company: user.company,
                address1: user.address1,
                address2: user.address2,
                country: user.country,
                zipcode: user.zipcode,
                state: user.state,
                city: user.city,
                mobile_number: user.mobileNumber,
            },
        });
        await this.expectCode(response, 201, 'createAccount');
    }

    async deleteAccount(email: string, password: string): Promise<void> {
        const response = await this.request.delete(`${this.baseUrl}/deleteAccount`, {
            form: { email, password },
        });
        await this.expectCode(response, 200, 'deleteAccount');
    }

    async verifyLogin(email: string, password: string): Promise<boolean> {
        const response = await this.request.post(`${this.baseUrl}/verifyLogin`, {
            form: { email, password },
        });
        const body = await this.parse<MessageResponse>(response);
        if (body.responseCode === 200) return true;
        if (body.responseCode === 404) return false;
        throw new Error(`verifyLogin failed: ${body.responseCode} ${body.message}`);
    }

    private async expectCode(response: APIResponse, expected: number, action: string): Promise<void> {
        const body = await this.parse<MessageResponse>(response);
        if (body.responseCode !== expected) {
            throw new Error(`${action} failed: ${body.responseCode} ${body.message}`);
        }
    }

    private async parse<T>(response: APIResponse): Promise<T> {
        if (!response.ok()) {
            throw new Error(`${response.url()} answered HTTP ${response.status()}`);
        }
        return (await response.json()) as T;
    }
}
