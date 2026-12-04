import { expect, test } from '../../services/fixtures';
import { invalidCartItems } from '../../config/testData';
import {
  addToCartApi,
  changeCartQuantityApi,
  createCart,
  createCartWith,
  getCart,
  readFieldErrors,
  removeFromCartApi,
} from '../../services/api/apiHelper';

test.describe('Shopping cart', () => {
  test('When a guest adds a product, the cart contains it with the chosen quantity', async ({
    productInStock,
    request,
  }) => {
    const cartId = await createCart(request);

    const response = await addToCartApi(request, cartId, productInStock.id, 2);
    const cart = await getCart(request, cartId);

    expect(response.status()).toBe(200);
    expect(cart.cart_items).toEqual([expect.objectContaining({ product_id: productInStock.id, quantity: 2 })]);
  });

  test('When the guest changes the quantity, the cart keeps one line with the new quantity', async ({
    productInStock,
    request,
  }) => {
    const cartId = await createCartWith(request, productInStock.id, 2);

    const response = await changeCartQuantityApi(request, cartId, productInStock.id, 5);
    const cart = await getCart(request, cartId);

    expect(response.status()).toBe(200);
    expect(cart.cart_items).toEqual([expect.objectContaining({ product_id: productInStock.id, quantity: 5 })]);
  });

  test('When the guest removes the only product, the cart is empty', async ({ productInStock, request }) => {
    const cartId = await createCartWith(request, productInStock.id, 1);

    const response = await removeFromCartApi(request, cartId, productInStock.id);
    const cart = await getCart(request, cartId);

    expect(response.status()).toBe(204);
    expect(cart.cart_items).toEqual([]);
  });

  for (const { name, productId, quantity, field, message } of invalidCartItems) {
    test(`When the guest adds ${name}, it is rejected with 422 and the cart stays empty`, async ({
      productInStock,
      request,
    }) => {
      const cartId = await createCart(request);

      const response = await addToCartApi(request, cartId, productId ?? productInStock.id, quantity);
      const cart = await getCart(request, cartId);

      expect(response.status()).toBe(422);
      expect(await readFieldErrors(response, field)).toContain(message);
      expect(cart.cart_items).toEqual([]);
    });
  }

  test('When the product is out of stock, it is not added to the cart', async ({ productOutOfStock, request }) => {
    test.fail(true, 'Known bug BUG-02: the API adds an out-of-stock product to the cart, only the UI blocks it');
    const cartId = await createCart(request);

    const response = await addToCartApi(request, cartId, productOutOfStock.id, 1);
    const cart = await getCart(request, cartId);

    expect(response.ok()).toBeFalsy();
    expect(cart.cart_items).toEqual([]);
  });
});
