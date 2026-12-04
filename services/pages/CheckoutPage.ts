import { Locator, Page } from '@playwright/test';
import s from '../../config/selectors/checkoutSelectors.json';

export type BankTransferDetails = { bankName: string; accountName: string; accountNumber: string };

export type AddressLookup = { country: string; postcode: string; houseNumber: string };

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  getCartLine(productName: string): Locator {
    return this.page.locator('tr').filter({ has: this.page.getByTestId(s.cart.productTitle).getByText(productName) });
  }

  getLineQuantity(productName: string): Locator {
    return this.getCartLine(productName).getByTestId(s.cart.productQuantity);
  }

  getLinePrice(productName: string): Locator {
    return this.getCartLine(productName).getByTestId(s.cart.linePrice);
  }

  getCartTotal(): Locator {
    return this.page.getByTestId(s.cart.cartTotal);
  }

  getCityInput(): Locator {
    return this.page.getByTestId(s.billingAddress.cityInput);
  }

  getMessage(text: string): Locator {
    return this.page.getByText(text);
  }

  async proceedFromCart() {
    await this.page.getByTestId(s.cart.proceedButton).click();
  }

  async proceedAsSignedInCustomer() {
    await this.page.getByTestId(s.signIn.proceedButton).click();
  }

  async fillBillingAddressByPostcode({ country, postcode, houseNumber }: AddressLookup) {
    await this.page.getByTestId(s.billingAddress.countrySelect).selectOption(country);
    await this.page.getByTestId(s.billingAddress.postalCodeInput).fill(postcode);
    await this.page.getByTestId(s.billingAddress.houseNumberInput).fill(houseNumber);
  }

  async proceedFromBillingAddress() {
    await this.page.getByTestId(s.billingAddress.proceedButton).click();
  }

  async payByBankTransfer({ bankName, accountName, accountNumber }: BankTransferDetails) {
    await this.page.getByTestId(s.payment.paymentMethodSelect).selectOption('bank-transfer');
    await this.page.getByTestId(s.payment.bankNameInput).fill(bankName);
    await this.page.getByTestId(s.payment.accountNameInput).fill(accountName);
    await this.page.getByTestId(s.payment.accountNumberInput).fill(accountNumber);
    await this.page.getByTestId(s.payment.finishButton).click();
  }

  async confirmOrder() {
    await this.page.getByTestId(s.payment.finishButton).click();
  }
}
