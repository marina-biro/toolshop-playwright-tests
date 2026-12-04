import { expect, test } from '../../services/fixtures';
import { NON_EXISTING_PRODUCT_ID, priceSortings, search } from '../../config/testData';
import texts from '../../config/texts.json';
import {
  getProductApi,
  getProductPage,
  ProductPage,
  readMessage,
  searchProductsApi,
} from '../../services/api/apiHelper';

test.describe('Product catalogue', () => {
  test(`When the customer searches for "${search.term}", every result has it in the name`, async ({ request }) => {
    const response = await searchProductsApi(request, search.term);
    const { data } = (await response.json()) as ProductPage;

    expect(response.status()).toBe(200);
    expect(data.length).toBeGreaterThan(0);
    for (const product of data) {
      expect(product.name.toLowerCase()).toContain(search.term);
    }
  });

  test('When the search matches nothing, an empty list is returned', async ({ request }) => {
    const response = await searchProductsApi(request, search.termWithoutResults);
    const page = (await response.json()) as ProductPage;

    expect(response.status()).toBe(200);
    expect(page.total).toBe(0);
    expect(page.data).toEqual([]);
  });

  test('When products are filtered by category, every result belongs to that category', async ({ request }) => {
    const { category } = (await getProductPage(request)).data[0];

    const { data } = await getProductPage(request, { by_category: category.id });

    expect(data.length).toBeGreaterThan(0);
    expect(data.map((product) => product.category.id)).toEqual(data.map(() => category.id));
  });

  test('When products are filtered by brand, every result belongs to that brand', async ({ request }) => {
    const { brand } = (await getProductPage(request)).data[0];

    const { data } = await getProductPage(request, { by_brand: brand.id });

    expect(data.length).toBeGreaterThan(0);
    expect(data.map((product) => product.brand.id)).toEqual(data.map(() => brand.id));
  });

  for (const { direction, order } of priceSortings) {
    test(`When products are sorted by price ${order}, the prices follow that order`, async ({ request }) => {
      const { data } = await getProductPage(request, { sort: `price,${direction}` });
      const prices = data.map((product) => product.price);

      const expected = [...prices].sort((a, b) => (direction === 'asc' ? a - b : b - a));
      expect(prices).toEqual(expected);
    });
  }

  test('When the customer pages through the catalogue, no product appears twice and none is missing', async ({
    request,
  }) => {
    const firstPage = await getProductPage(request, { page: 1 });
    const seenIds: string[] = firstPage.data.map((product) => product.id);

    for (let page = 2; page <= firstPage.last_page; page++) {
      const { data } = await getProductPage(request, { page });
      seenIds.push(...data.map((product) => product.id));
    }

    expect(new Set(seenIds).size).toBe(seenIds.length);
    expect(seenIds).toHaveLength(firstPage.total);
  });

  test('When the product does not exist, it returns 404', async ({ request }) => {
    const response = await getProductApi(request, NON_EXISTING_PRODUCT_ID);

    expect(response.status()).toBe(404);
    expect(await readMessage(response)).toBe(texts.api.notFound);
  });
});
