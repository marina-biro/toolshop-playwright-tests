import { Locator, Page } from '@playwright/test';
import s from '../../config/selectors/favoritesSelectors.json';

export class FavoritesPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/account/favorites');
  }

  getPageTitle(): Locator {
    return this.page.getByTestId(s.pageTitle);
  }

  getProductNames(): Locator {
    return this.page.getByTestId(s.productName);
  }
}
