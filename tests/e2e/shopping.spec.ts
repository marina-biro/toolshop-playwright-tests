import { bankTransfer, billingAddressLookup } from '../../config/testData';
import texts from '../../config/texts.json';
import { seedNewCustomer } from '../../services/api/apiHelper';
import { expect, signInWithToken, test } from '../../services/fixtures';

const formatPrice = (amount: number) => `$${amount.toFixed(2)}`;

test.describe('Shopping', () => {
  test('When a guest adds three pieces of a product, the cart shows the quantity and the total price', async ({
    productInStock,
    header,
    productPage,
    checkoutPage,
  }) => {
    const { price } = productInStock;
    await productPage.open(productInStock.id);

    await productPage.setQuantity(3);
    await productPage.addToCart();

    await expect(header.getNotification(texts.ui.productAddedToCart)).toBeVisible();
    await expect(header.getCartQuantity()).toHaveText('3');
    await header.openCart();
    await expect(checkoutPage.getLineQuantity(productInStock.name)).toHaveValue('3');
    await expect(checkoutPage.getLinePrice(productInStock.name)).toHaveText(formatPrice(price * 3));
    await expect(checkoutPage.getCartTotal()).toHaveText(formatPrice(price * 3));
  });

  test('When a guest tries to add a product to favorites, they are told to sign in first', async ({
    productInStock,
    header,
    productPage,
  }) => {
    await productPage.open(productInStock.id);

    await productPage.addToFavorites();

    await expect(header.getNotification(texts.ui.favoriteNeedsLogin)).toBeVisible();
  });

  test('When a signed-in customer adds a product to favorites, it is listed on their favorites page', async ({
    productInStock,
    page,
    request,
    header,
    productPage,
    favoritesPage,
  }) => {
    const customer = await seedNewCustomer(request);
    await signInWithToken(page, customer.token);
    await productPage.open(productInStock.id);

    await productPage.addToFavorites();

    await expect(header.getNotification(texts.ui.productAddedToFavorites)).toBeVisible();
    await favoritesPage.open();
    await expect(favoritesPage.getPageTitle()).toHaveText(texts.ui.favoritesTitle);
    await expect(favoritesPage.getProductNames()).toHaveText([productInStock.name]);
  });

  test('When a signed-in customer pays by bank transfer, the order is confirmed with an invoice number', async ({
    productInStock,
    page,
    request,
    header,
    productPage,
    checkoutPage,
  }) => {
    const customer = await seedNewCustomer(request);
    await signInWithToken(page, customer.token);
    await productPage.open(productInStock.id);
    await productPage.addToCart();
    await expect(header.getCartQuantity()).toHaveText('1');

    await test.step('Go through the cart and sign-in steps', async () => {
      await header.openCart();
      await checkoutPage.proceedFromCart();
      await checkoutPage.proceedAsSignedInCustomer();
    });

    await test.step('Fill the billing address from the postcode lookup', async () => {
      await checkoutPage.fillBillingAddressByPostcode(billingAddressLookup);
      await expect(checkoutPage.getCityInput()).not.toHaveValue(customer.address.city);
      await checkoutPage.proceedFromBillingAddress();
    });

    await test.step('Pay by bank transfer and confirm the order', async () => {
      await checkoutPage.payByBankTransfer(bankTransfer);
      await expect(checkoutPage.getMessage(texts.ui.paymentSuccessful)).toBeVisible();
      await checkoutPage.confirmOrder();
    });

    await expect(checkoutPage.getMessage(texts.ui.orderConfirmed)).toContainText(/INV-\d+/);
  });
});
