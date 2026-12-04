import { expect, test } from '../../services/fixtures';
import { demoAccounts, FAILED_LOGINS_BEFORE_LOCK } from '../../config/constants';
import { buildNewCustomer, invalidRegistrations, unauthorizedTokens } from '../../config/testData';
import texts from '../../config/texts.json';
import {
  getAccessToken,
  getAllUsersApi,
  getProfileApi,
  loginApi,
  logoutApi,
  readFieldErrors,
  readMessage,
  registerCustomerApi,
  seedNewCustomer,
} from '../../services/api/apiHelper';

test.describe('Customer account', () => {
  test('When a registered customer logs in, their token opens their own profile', async ({ request }) => {
    const token = await getAccessToken(request, demoAccounts.customer);

    const response = await getProfileApi(request, token);

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ email: demoAccounts.customer });
  });

  test('When the password is wrong, login is rejected with 401', async ({ request }) => {
    const response = await loginApi(request, demoAccounts.customer, 'Wrong!Pass1');

    expect(response.status()).toBe(401);
    expect(await readMessage(response)).toBe(texts.api.unauthorized);
  });

  test('When a customer enters a wrong password three times, the account is locked even for the right password', async ({
    request,
  }) => {
    const customer = await seedNewCustomer(request);

    for (let attempt = 1; attempt <= FAILED_LOGINS_BEFORE_LOCK; attempt++) {
      const failed = await loginApi(request, customer.email, 'Wrong!Pass1');
      expect(failed.status(), `failed attempt ${attempt}`).toBe(401);
    }
    const response = await loginApi(request, customer.email, customer.password);

    expect(response.status()).toBe(423);
    expect(await readMessage(response)).toBe(texts.api.accountLocked);
  });

  test('When a new customer registers, they can log in with the new account', async ({ request }) => {
    const customer = buildNewCustomer();

    const registration = await registerCustomerApi(request, customer);
    const login = await loginApi(request, customer.email, customer.password);

    expect(registration.status()).toBe(201);
    expect(login.status()).toBe(200);
  });

  test('When the email is already registered, a second registration is rejected with 409', async ({ request }) => {
    const customer = await seedNewCustomer(request);

    const response = await registerCustomerApi(request, { ...buildNewCustomer(), email: customer.email });

    expect(response.status()).toBe(409);
    expect(await readFieldErrors(response, 'email')).toContain(texts.api.duplicateEmail);
  });

  for (const { name, changes, field, message, knownBug } of invalidRegistrations) {
    test(`When a customer registers with ${name}, it is rejected with 422`, async ({ request }) => {
      test.fail(!!knownBug, `Known bug ${knownBug}`);

      const response = await registerCustomerApi(request, { ...buildNewCustomer(), ...changes });

      expect(response.status()).toBe(422);
      expect(await readFieldErrors(response, field)).toContain(message);
    });
  }

  test('When the customer logs out, the old token no longer opens the profile', async ({ request }) => {
    const customer = await seedNewCustomer(request);

    const logout = await logoutApi(request, customer.token);
    const profile = await getProfileApi(request, customer.token);

    expect(logout.status()).toBe(200);
    expect(await readMessage(logout)).toBe(texts.api.loggedOut);
    expect(profile.status()).toBe(401);
  });

  for (const { name, token } of unauthorizedTokens) {
    test(`When the profile is requested ${name}, it is rejected with 401`, async ({ request }) => {
      const response = await getProfileApi(request, token);

      expect(response.status()).toBe(401);
      expect(await readMessage(response)).toBe(texts.api.unauthorized);
    });
  }

  test('When a customer asks for the list of all users, it is forbidden', async ({ request }) => {
    const token = await getAccessToken(request, demoAccounts.customer);

    const response = await getAllUsersApi(request, token);

    expect(response.status()).toBe(403);
    expect(await readMessage(response)).toBe(texts.api.forbidden);
  });
});
