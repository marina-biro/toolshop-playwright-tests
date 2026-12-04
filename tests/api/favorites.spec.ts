import { expect, test } from '../../services/fixtures';
import texts from '../../config/texts.json';
import {
  addFavoriteApi,
  getFavoriteProductIds,
  getFavoritesApi,
  readMessage,
  seedNewCustomer,
} from '../../services/api/apiHelper';

test.describe('Favorites', () => {
  test('When the customer adds a product to favorites, it appears in their list', async ({
    productInStock,
    request,
  }) => {
    const customer = await seedNewCustomer(request);

    const response = await addFavoriteApi(request, customer.token, productInStock.id);

    expect(response.status()).toBe(201);
    expect(await getFavoriteProductIds(request, customer.token)).toEqual([productInStock.id]);
  });

  test('When the customer adds the same product twice, the second attempt is rejected with 409', async ({
    productInStock,
    request,
  }) => {
    const customer = await seedNewCustomer(request);
    await addFavoriteApi(request, customer.token, productInStock.id);

    const response = await addFavoriteApi(request, customer.token, productInStock.id);

    expect(response.status()).toBe(409);
    expect(await readMessage(response)).toBe(texts.api.duplicateFavorite);
    expect(await getFavoriteProductIds(request, customer.token)).toEqual([productInStock.id]);
  });

  test("When another customer opens their favorites, they do not see the first customer's product", async ({
    productInStock,
    request,
  }) => {
    const [owner, otherCustomer] = await Promise.all([seedNewCustomer(request), seedNewCustomer(request)]);
    await addFavoriteApi(request, owner.token, productInStock.id);

    expect(await getFavoriteProductIds(request, otherCustomer.token)).toEqual([]);
  });

  test('When a guest asks for favorites without a token, it is rejected with 401', async ({ request }) => {
    const response = await getFavoritesApi(request);

    expect(response.status()).toBe(401);
    expect(await readMessage(response)).toBe(texts.api.unauthorized);
  });
});
