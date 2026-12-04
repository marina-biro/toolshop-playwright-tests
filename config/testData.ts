import { NEW_CUSTOMER_PASSWORD } from './constants';
import texts from './texts.json';

export const NON_EXISTING_PRODUCT_ID = '01ZZZZZZZZZZZZZZZZZZZZZZZZ';

export const search = {
  term: 'hammer',
  termWithoutResults: 'zzz-no-such-tool',
};

export const priceSortings = [
  { direction: 'asc', order: 'from lowest to highest' },
  { direction: 'desc', order: 'from highest to lowest' },
] as const;

export const billingAddressLookup = { country: 'NL', postcode: '1011AB', houseNumber: '1' };

export const addressInWrongCountry = { city: 'Vienna', country: 'NL', state: 'Groningen', postcode: '1011AB' };

export type InvalidRegistration = {
  name: string;
  changes: Record<string, string>;
  field: string;
  message: string;
  knownBug?: string;
};

export const invalidRegistrations: InvalidRegistration[] = [
  {
    name: 'a password shorter than 8 characters',
    changes: { password: 'Ab1!' },
    field: 'password',
    message: texts.api.passwordTooShort,
  },
  {
    name: 'a date of birth younger than 18 years',
    changes: { dob: `${new Date().getFullYear() - 10}-01-01` },
    field: 'dob',
    message: texts.api.customerTooYoung,
  },
  {
    name: 'an email address without @',
    changes: { email: 'not-an-email' },
    field: 'email',
    message: texts.api.invalidEmail,
    knownBug: 'BUG-01: registration accepts an email address without @ and creates the account',
  },
];

export const unauthorizedTokens = [
  { name: 'without a token', token: undefined },
  { name: 'with an invalid token', token: 'not-a-real-token' },
];

export type InvalidCartItem = { name: string; productId?: string; quantity: number; field: string; message: string };

export const invalidCartItems: InvalidCartItem[] = [
  {
    name: 'a product that does not exist',
    productId: NON_EXISTING_PRODUCT_ID,
    quantity: 1,
    field: 'product_id',
    message: texts.api.invalidProduct,
  },
  {
    name: 'a quantity of 0',
    quantity: 0,
    field: 'quantity',
    message: texts.api.quantityTooLow,
  },
];

export type PaymentCase = {
  name: string;
  method: string;
  details: Record<string, string | number>;
  accepted: boolean;
  message: string;
  knownBug?: string;
};

export const paymentCases: PaymentCase[] = [
  {
    name: 'bank transfer',
    method: 'bank-transfer',
    details: { bank_name: 'Test Bank', account_name: 'Test Customer', account_number: '1234567' },
    accepted: true,
    message: texts.api.paymentSuccessful,
  },
  {
    name: 'a credit card',
    method: 'credit-card',
    details: {
      credit_card_number: '0000-0000-0000-0000',
      expiration_date: '12/2030',
      cvv: '123',
      card_holder_name: 'Test Customer',
    },
    accepted: true,
    message: texts.api.paymentSuccessful,
  },
  {
    name: 'a gift card number in the wrong format',
    method: 'gift-card',
    details: { gift_card_number: '1234', validation_code: '1234' },
    accepted: false,
    message: texts.api.invalidGiftCardNumber,
  },
  {
    name: 'a payment method that does not exist',
    method: 'crypto-coins',
    details: {},
    accepted: false,
    message: texts.api.invalidPaymentMethod,
    knownBug: 'BUG-03: payment check reports success for a payment method that does not exist',
  },
];

export const bankTransfer = { bankName: 'Test Bank', accountName: 'Test Customer', accountNumber: '1234567' };

export function buildNewCustomer() {
  const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    first_name: 'Test',
    last_name: 'Customer',
    dob: '1990-01-01',
    phone: '0612345678',
    email: `qa.${unique}@example.com`,
    password: NEW_CUSTOMER_PASSWORD,
    address: { street: 'Main Street 1', city: 'Novi Sad', state: 'Vojvodina', country: 'RS', postal_code: '21000' },
  };
}

export type NewCustomer = ReturnType<typeof buildNewCustomer>;
