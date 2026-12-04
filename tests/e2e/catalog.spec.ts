import { search } from '../../config/testData';
import texts from '../../config/texts.json';
import { expect, test } from '../../services/fixtures';

test.describe('Catalogue page', () => {
  test(`When a guest searches for "${search.term}", the page lists only matching products and their count`, async ({
    catalogPage,
  }) => {
    await catalogPage.open();

    await catalogPage.searchFor(search.term);

    await expect(catalogPage.getSearchCaption()).toContainText(search.term);
    await expect(catalogPage.getSearchResultNames().first()).toBeVisible();
    const names = await catalogPage.getSearchResultNames().allInnerTexts();
    for (const name of names) {
      expect(name.toLowerCase()).toContain(search.term);
    }
    await expect(catalogPage.getSearchResultCount()).toContainText(`${names.length} products found`);
  });

  test('When a product is out of stock, its page says so and it cannot be added to the cart', async ({
    productOutOfStock,
    productPage,
  }) => {
    await productPage.open(productOutOfStock.id);

    await expect(productPage.getProductName()).toHaveText(productOutOfStock.name);
    await expect(productPage.getOutOfStockLabel()).toHaveText(texts.ui.outOfStock);
    await expect(productPage.getAddToCartButton()).toBeDisabled();
  });
});
