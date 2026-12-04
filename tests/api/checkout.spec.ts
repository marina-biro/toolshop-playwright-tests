import { expect, test } from '../../services/fixtures';
import { addressInWrongCountry, paymentCases } from '../../config/testData';
import texts from '../../config/texts.json';
import {
  checkPaymentApi,
  createCartWith,
  createInvoiceApi,
  getInvoiceApi,
  Invoice,
  lookUpBillingAddress,
  readFieldErrors,
  readMessage,
  seedNewCustomer,
} from '../../services/api/apiHelper';

test.describe('Checkout', () => {
  test("When the customer places an order, the invoice has the cart's products, quantities and total", async ({
    productInStock,
    request,
  }) => {
    const customer = await seedNewCustomer(request);
    const address = await lookUpBillingAddress(request);
    const cartId = await createCartWith(request, productInStock.id, 2);

    const created = await createInvoiceApi(request, customer.token, cartId, address);
    const { id } = (await created.json()) as Invoice;
    const invoice = (await (await getInvoiceApi(request, customer.token, id)).json()) as Invoice;

    expect(created.status()).toBe(201);
    expect(invoice.invoice_number).toMatch(/^INV-\d+$/);
    expect(invoice.invoicelines).toEqual([expect.objectContaining({ product_id: productInStock.id, quantity: 2 })]);
    const [line] = invoice.invoicelines;
    expect(invoice.total).toBeCloseTo(line.unit_price * line.quantity, 2);
  });

  test("When another customer opens someone else's invoice, it is not found", async ({ productInStock, request }) => {
    const [owner, otherCustomer] = await Promise.all([seedNewCustomer(request), seedNewCustomer(request)]);
    const address = await lookUpBillingAddress(request);
    const cartId = await createCartWith(request, productInStock.id, 1);
    const { id } = (await (await createInvoiceApi(request, owner.token, cartId, address)).json()) as Invoice;

    const response = await getInvoiceApi(request, otherCustomer.token, id);

    expect(response.status()).toBe(404);
    expect(await readMessage(response)).toBe(texts.api.notFound);
  });

  test('When the billing city does not belong to the chosen country, the order is rejected with 422', async ({
    productInStock,
    request,
  }) => {
    const customer = await seedNewCustomer(request);
    const cartId = await createCartWith(request, productInStock.id, 1);
    const { city, country, state, postcode } = addressInWrongCountry;

    const response = await createInvoiceApi(request, customer.token, cartId, {
      street: 'Main Street 1',
      city,
      country,
      state,
      postcode,
    });

    expect(response.status()).toBe(422);
    expect(await readFieldErrors(response, 'billing_country')).toContain(texts.api.cityNotInCountry);
  });

  test.describe('Payment check', () => {
    for (const { name, method, details, accepted, message, knownBug } of paymentCases) {
      const expectation = accepted ? 'it is accepted' : 'it is rejected with 422';

      test(`When the customer pays with ${name}, ${expectation}`, async ({ request }) => {
        test.fail(!!knownBug, `Known bug ${knownBug}`);

        const response = await checkPaymentApi(request, method, details);

        expect(response.status()).toBe(accepted ? 200 : 422);
        expect(await readMessage(response)).toBe(message);
      });
    }
  });
});
