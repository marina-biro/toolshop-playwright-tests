import { test as base, Page } from '@playwright/test';
import { AUTH_TOKEN_STORAGE_KEY } from '../config/constants';
import { findProductInStock, findProductOutOfStock, Product } from './api/apiHelper';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { Header } from './pages/Header';
import { LoginPage } from './pages/LoginPage';
import { ProductPage } from './pages/ProductPage';

type Pages = {
  header: Header;
  loginPage: LoginPage;
  catalogPage: CatalogPage;
  productPage: ProductPage;
  checkoutPage: CheckoutPage;
  favoritesPage: FavoritesPage;
};

type CatalogueProducts = {
  productInStock: Product;
  productOutOfStock: Product;
};

export const test = base.extend<Pages & CatalogueProducts>({
  productInStock: async ({ request }, use) => use(await findProductInStock(request)),
  productOutOfStock: async ({ request }, use) => use(await findProductOutOfStock(request)),
  header: async ({ page }, use) => use(new Header(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  catalogPage: async ({ page }, use) => use(new CatalogPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  favoritesPage: async ({ page }, use) => use(new FavoritesPage(page)),
});

export { expect } from '@playwright/test';

export async function signInWithToken(page: Page, token: string) {
  await page.addInitScript(([key, value]) => window.localStorage.setItem(key, value), [AUTH_TOKEN_STORAGE_KEY, token]);
}
