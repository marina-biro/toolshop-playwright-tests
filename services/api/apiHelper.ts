import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { API_URL, DEMO_PASSWORD } from '../../config/constants';
import { billingAddressLookup, buildNewCustomer, NewCustomer } from '../../config/testData';

export type Product = {
  id: string;
  name: string;
  price: number;
  in_stock: boolean;
  is_rental: boolean;
  category: { id: string; name: string };
  brand: { id: string; name: string };
};

export type ProductPage = { current_page: number; last_page: number; total: number; data: Product[] };

export type CartItem = { product_id: string; quantity: number };

export type Cart = { id: string; cart_items: CartItem[] };

export type InvoiceLine = { product_id: string; quantity: number; unit_price: number };

export type Invoice = {
  id: string;
  invoice_number: string;
  total: number;
  status: string;
  invoicelines: InvoiceLine[];
};

export type BillingAddress = { street: string; city: string; state: string; country: string; postcode: string };

function jsonHeaders(token?: string): Record<string, string> {
  return token ? { Accept: 'application/json', Authorization: `Bearer ${token}` } : { Accept: 'application/json' };
}

export async function loginApi(request: APIRequestContext, email: string, password = DEMO_PASSWORD) {
  return request.post(`${API_URL}/users/login`, { headers: jsonHeaders(), data: { email, password } });
}

export async function getAccessToken(request: APIRequestContext, email: string, password = DEMO_PASSWORD) {
  const response = await loginApi(request, email, password);
  expect(response.ok(), `login of ${email} should succeed`).toBeTruthy();
  const body = (await response.json()) as { access_token: string };
  return body.access_token;
}

export async function registerCustomerApi(request: APIRequestContext, customer: object) {
  return request.post(`${API_URL}/users/register`, { headers: jsonHeaders(), data: customer });
}

export async function seedNewCustomer(request: APIRequestContext): Promise<NewCustomer & { token: string }> {
  const customer = buildNewCustomer();
  const response = await registerCustomerApi(request, customer);
  expect(response.status(), `registration of ${customer.email} should succeed`).toBe(201);
  const token = await getAccessToken(request, customer.email, customer.password);
  return { ...customer, token };
}

export async function getProfileApi(request: APIRequestContext, token?: string) {
  return request.get(`${API_URL}/users/me`, { headers: jsonHeaders(token) });
}

export async function logoutApi(request: APIRequestContext, token: string) {
  return request.get(`${API_URL}/users/logout`, { headers: jsonHeaders(token) });
}

export async function getAllUsersApi(request: APIRequestContext, token: string) {
  return request.get(`${API_URL}/users`, { headers: jsonHeaders(token) });
}

export async function getProductsApi(request: APIRequestContext, params: Record<string, string | number> = {}) {
  return request.get(`${API_URL}/products`, { headers: jsonHeaders(), params });
}

export async function getProductPage(request: APIRequestContext, params: Record<string, string | number> = {}) {
  const response = await getProductsApi(request, params);
  expect(response.ok()).toBeTruthy();
  return (await response.json()) as ProductPage;
}

async function findProduct(request: APIRequestContext, isWanted: (product: Product) => boolean) {
  const { last_page } = await getProductPage(request);
  for (let page = 1; page <= last_page; page++) {
    const { data } = await getProductPage(request, { page, is_rental: 'false' });
    const product = data.find(isWanted);
    if (product) return product;
  }
  throw new Error('No product in the catalogue matches the wanted stock state');
}

export async function findProductInStock(request: APIRequestContext) {
  return findProduct(request, (product) => product.in_stock && !product.is_rental);
}

export async function findProductOutOfStock(request: APIRequestContext) {
  return findProduct(request, (product) => !product.in_stock && !product.is_rental);
}

export async function searchProductsApi(request: APIRequestContext, term: string) {
  return request.get(`${API_URL}/products/search`, { headers: jsonHeaders(), params: { q: term } });
}

export async function getProductApi(request: APIRequestContext, productId: string) {
  return request.get(`${API_URL}/products/${productId}`, { headers: jsonHeaders() });
}

export async function createCart(request: APIRequestContext) {
  const response = await request.post(`${API_URL}/carts`, { headers: jsonHeaders() });
  expect(response.status()).toBe(201);
  const body = (await response.json()) as { id: string };
  return body.id;
}

export async function addToCartApi(request: APIRequestContext, cartId: string, productId: string, quantity: number) {
  return request.post(`${API_URL}/carts/${cartId}`, {
    headers: jsonHeaders(),
    data: { product_id: productId, quantity },
  });
}

export async function changeCartQuantityApi(
  request: APIRequestContext,
  cartId: string,
  productId: string,
  quantity: number,
) {
  return request.put(`${API_URL}/carts/${cartId}/product/quantity`, {
    headers: jsonHeaders(),
    data: { product_id: productId, quantity },
  });
}

export async function removeFromCartApi(request: APIRequestContext, cartId: string, productId: string) {
  return request.delete(`${API_URL}/carts/${cartId}/product/${productId}`, { headers: jsonHeaders() });
}

export async function getCart(request: APIRequestContext, cartId: string) {
  const response = await request.get(`${API_URL}/carts/${cartId}`, { headers: jsonHeaders() });
  expect(response.ok()).toBeTruthy();
  return (await response.json()) as Cart;
}

export async function createCartWith(request: APIRequestContext, productId: string, quantity: number) {
  const cartId = await createCart(request);
  const response = await addToCartApi(request, cartId, productId, quantity);
  expect(response.ok()).toBeTruthy();
  return cartId;
}

export async function addFavoriteApi(request: APIRequestContext, token: string | undefined, productId: string) {
  return request.post(`${API_URL}/favorites`, { headers: jsonHeaders(token), data: { product_id: productId } });
}

export async function getFavoritesApi(request: APIRequestContext, token?: string) {
  return request.get(`${API_URL}/favorites`, { headers: jsonHeaders(token) });
}

export async function getFavoriteProductIds(request: APIRequestContext, token: string) {
  const response = await getFavoritesApi(request, token);
  expect(response.ok()).toBeTruthy();
  const favorites = (await response.json()) as { product_id: string }[];
  return favorites.map((favorite) => favorite.product_id);
}

export async function lookUpBillingAddress(request: APIRequestContext): Promise<BillingAddress> {
  const { country, postcode, houseNumber } = billingAddressLookup;
  const response = await request.get(`${API_URL}/postcode-lookup`, {
    headers: jsonHeaders(),
    params: { country, postcode, house_number: houseNumber },
  });
  expect(response.ok()).toBeTruthy();
  const address = (await response.json()) as BillingAddress;
  return { ...address, country, postcode };
}

export async function createInvoiceApi(
  request: APIRequestContext,
  token: string,
  cartId: string,
  address: BillingAddress,
) {
  return request.post(`${API_URL}/invoices`, {
    headers: jsonHeaders(token),
    data: {
      billing_street: address.street,
      billing_city: address.city,
      billing_state: address.state,
      billing_country: address.country,
      billing_postal_code: address.postcode,
      payment_method: 'cash-on-delivery',
      payment_details: {},
      cart_id: cartId,
    },
  });
}

export async function getInvoiceApi(request: APIRequestContext, token: string, invoiceId: string) {
  return request.get(`${API_URL}/invoices/${invoiceId}`, { headers: jsonHeaders(token) });
}

export async function checkPaymentApi(
  request: APIRequestContext,
  method: string,
  details: Record<string, string | number>,
) {
  return request.post(`${API_URL}/payment/check`, {
    headers: jsonHeaders(),
    data: { payment_method: method, payment_details: details },
  });
}

export async function readMessage(response: APIResponse) {
  const body = (await response.json()) as { message?: string; error?: string };
  return body.message ?? body.error;
}

export async function readFieldErrors(response: APIResponse, field: string) {
  const body = (await response.json()) as Record<string, string[]> & { errors?: Record<string, string[]> };
  return body.errors?.[field] ?? body[field] ?? [];
}
