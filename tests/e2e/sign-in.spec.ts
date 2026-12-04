import { DEMO_PASSWORD, demoAccounts } from '../../config/constants';
import texts from '../../config/texts.json';
import { expect, test } from '../../services/fixtures';

test.describe('Sign in', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('When a registered customer signs in, they land on their account page', async ({ page, loginPage }) => {
    await loginPage.logIn(demoAccounts.customer, DEMO_PASSWORD);

    await expect(page).toHaveURL(/\/account$/);
    await expect(loginPage.getPageTitle()).toHaveText(texts.ui.myAccountTitle);
  });

  test('When the password is wrong, the customer stays on the sign-in page and sees an error', async ({
    page,
    loginPage,
  }) => {
    await loginPage.logIn(demoAccounts.customer, 'Wrong!Pass1');

    await expect(loginPage.getLoginError()).toHaveText(texts.ui.loginError);
    await expect(page).toHaveURL(/\/auth\/login$/);
  });
});
