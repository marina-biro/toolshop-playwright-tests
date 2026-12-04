import { Locator, Page } from '@playwright/test';
import s from '../../config/selectors/catalogSelectors.json';

export class CatalogPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/');
  }

  getSearchCaption(): Locator {
    return this.page.getByTestId(s.searchCaption);
  }

  getSearchResultCount(): Locator {
    return this.page.getByTestId(s.searchResultCount);
  }

  getSearchResultNames(): Locator {
    return this.page.getByTestId(s.searchCompleted).getByTestId(s.productName);
  }

  async searchFor(term: string) {
    await this.page.getByTestId(s.searchInput).fill(term);
    await this.page.getByTestId(s.searchButton).click();
  }
}
