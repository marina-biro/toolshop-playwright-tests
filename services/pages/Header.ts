import { Locator, Page } from '@playwright/test';
import s from '../../config/selectors/headerSelectors.json';

export class Header {
  constructor(private readonly page: Page) {}

  getSignInLink(): Locator {
    return this.page.getByTestId(s.signInLink);
  }

  getCartQuantity(): Locator {
    return this.page.getByTestId(s.cartQuantity);
  }

  getNotification(text: string): Locator {
    return this.page.getByRole('alert').filter({ hasText: text });
  }

  async openCart() {
    await this.page.getByTestId(s.cartLink).click();
  }
}
