import { randomBytes, randomInt } from 'node:crypto';

export interface ShopUser {
    title: 'Mr' | 'Mrs';
    name: string;
    email: string;
    password: string;
    birthDay: string;
    birthMonth: string;
    birthYear: string;
    firstName: string;
    lastName: string;
    company: string;
    address1: string;
    address2: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
}

export interface PaymentCard {
    nameOnCard: string;
    number: string;
    cvc: string;
    expiryMonth: string;
    expiryYear: string;
}

const COUNTRIES = ['India', 'United States', 'Canada', 'Australia', 'Israel', 'New Zealand', 'Singapore'];

const pick = <T>(items: readonly T[]): T => items[randomInt(items.length)];

const digits = (length: number): string =>
    Array.from({ length }, () => randomInt(10)).join('');

export function generateUser(overrides: Partial<ShopUser> = {}): ShopUser {
    const id = `${Date.now().toString(36)}${randomBytes(4).toString('hex')}`;

    return {
        title: pick(['Mr', 'Mrs'] as const),
        name: `Shopper ${id}`,
        email: `shopper.${id}@example.com`,
        password: randomBytes(12).toString('base64url'),
        birthDay: String(randomInt(1, 29)),
        birthMonth: String(randomInt(1, 13)),
        birthYear: String(randomInt(1960, 2004)),
        firstName: 'Test',
        lastName: `Shopper${id}`,
        company: `Company ${id}`,
        address1: `${randomInt(1, 1000)} Main Street`,
        address2: `Apartment ${randomInt(1, 100)}`,
        country: pick(COUNTRIES),
        state: `State ${digits(3)}`,
        city: `City ${digits(3)}`,
        zipcode: digits(5),
        mobileNumber: `555${digits(7)}`,
        ...overrides,
    };
}

export function generatePaymentCard(user: ShopUser): PaymentCard {
    return {
        nameOnCard: `${user.firstName} ${user.lastName}`,
        number: `4${digits(15)}`,
        cvc: digits(3),
        expiryMonth: String(randomInt(1, 13)).padStart(2, '0'),
        expiryYear: String(new Date().getFullYear() + randomInt(1, 6)),
    };
}
