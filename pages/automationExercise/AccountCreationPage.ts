import { expect, type Locator, type Page } from '@playwright/test';
import type { ShopUser } from '../../utils/generateUser';
import { BaseShopPage } from './BaseShopPage';

export class AccountCreationPage extends BaseShopPage {
    protected readonly path = '/signup';

    // Selectors
    readonly heading: Locator;
    readonly mrRadio: Locator;
    readonly mrsRadio: Locator;
    readonly nameInput: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly daySelect: Locator;
    readonly monthSelect: Locator;
    readonly yearSelect: Locator;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly companyInput: Locator;
    readonly address1Input: Locator;
    readonly address2Input: Locator;
    readonly countrySelect: Locator;
    readonly stateInput: Locator;
    readonly cityInput: Locator;
    readonly zipcodeInput: Locator;
    readonly mobileNumberInput: Locator;
    readonly createAccountButton: Locator;
    readonly accountCreatedHeading: Locator;
    readonly continueButton: Locator;

    constructor(page: Page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Enter Account Information' });
        this.mrRadio = page.locator('#id_gender1');
        this.mrsRadio = page.locator('#id_gender2');
        this.nameInput = page.locator('[data-qa="name"]');
        this.emailInput = page.locator('[data-qa="email"]');
        this.passwordInput = page.locator('[data-qa="password"]');
        this.daySelect = page.locator('[data-qa="days"]');
        this.monthSelect = page.locator('[data-qa="months"]');
        this.yearSelect = page.locator('[data-qa="years"]');
        this.firstNameInput = page.locator('[data-qa="first_name"]');
        this.lastNameInput = page.locator('[data-qa="last_name"]');
        this.companyInput = page.locator('[data-qa="company"]');
        this.address1Input = page.locator('[data-qa="address"]');
        this.address2Input = page.locator('[data-qa="address2"]');
        this.countrySelect = page.locator('[data-qa="country"]');
        this.stateInput = page.locator('[data-qa="state"]');
        this.cityInput = page.locator('[data-qa="city"]');
        this.zipcodeInput = page.locator('[data-qa="zipcode"]');
        this.mobileNumberInput = page.locator('[data-qa="mobile_number"]');
        this.createAccountButton = page.locator('[data-qa="create-account"]');
        this.accountCreatedHeading = page.locator('[data-qa="account-created"]');
        this.continueButton = page.locator('[data-qa="continue-button"]');
    }

    async fillForm(user: ShopUser): Promise<void> {
        await (user.title === 'Mr' ? this.mrRadio : this.mrsRadio).check();
        await this.nameInput.fill(user.name);
        await expect(this.emailInput).toHaveValue(user.email);
        await this.passwordInput.fill(user.password);
        await this.daySelect.selectOption(user.birthDay);
        await this.monthSelect.selectOption(user.birthMonth);
        await this.yearSelect.selectOption(user.birthYear);
        await this.firstNameInput.fill(user.firstName);
        await this.lastNameInput.fill(user.lastName);
        await this.companyInput.fill(user.company);
        await this.address1Input.fill(user.address1);
        await this.address2Input.fill(user.address2);
        await this.countrySelect.selectOption(user.country);
        await this.stateInput.fill(user.state);
        await this.cityInput.fill(user.city);
        await this.zipcodeInput.fill(user.zipcode);
        await this.mobileNumberInput.fill(user.mobileNumber);
    }

    async createAccount(user: ShopUser): Promise<void> {
        await this.fillForm(user);
        await this.createAccountButton.click();
        await this.page.waitForURL('/account_created');
    }

    async continueToShop(): Promise<void> {
        await this.continueButton.click();
        await this.page.waitForURL('/');
    }

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL('/signup');
        await expect(this.heading).toBeVisible();
    }

    async expectAccountCreated(): Promise<void> {
        await expect(this.accountCreatedHeading).toBeVisible();
        await expect(this.accountCreatedHeading).toHaveText('Account Created!');
    }
}
