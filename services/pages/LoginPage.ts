import { Locator, Page } from '@playwright/test';
import s from '../../config/selectors/loginSelectors.json';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/auth/login');
  }

  getLoginError(): Locator {
    return this.page.getByTestId(s.loginError);
  }

  getPageTitle(): Locator {
    return this.page.getByTestId(s.pageTitle);
  }

  async logIn(email: string, password: string) {
    await this.page.getByTestId(s.emailInput).fill(email);
    await this.page.getByTestId(s.passwordInput).fill(password);
    await this.page.getByTestId(s.loginButton).click();
  }
}
