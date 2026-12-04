import { Locator, Page } from '@playwright/test';
import s from '../../config/selectors/productSelectors.json';

export class ProductPage {
  constructor(private readonly page: Page) {}

  async open(productId: string) {
    await this.page.goto(`/product/${productId}`);
  }

  getProductName(): Locator {
    return this.page.getByTestId(s.productName);
  }

  getOutOfStockLabel(): Locator {
    return this.page.getByTestId(s.outOfStockLabel);
  }

  getAddToCartButton(): Locator {
    return this.page.getByTestId(s.addToCartButton);
  }

  async setQuantity(quantity: number) {
    await this.page.getByTestId(s.quantityInput).fill(String(quantity));
  }

  async addToCart() {
    await this.getAddToCartButton().click();
  }

  async addToFavorites() {
    await this.page.getByTestId(s.addToFavoritesButton).click();
  }
}
