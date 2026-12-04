# Known bugs

Bugs found by this suite on [practicesoftwaretesting.com](https://practicesoftwaretesting.com). Each one has a test
that asserts the **correct** behaviour and is marked with `test.fail(...)`, so the suite stays green while the bug
exists and reports an _unexpected pass_ as soon as it is fixed.

| ID     | Summary                                                       | Test                                                                          | Priority |
| ------ | ------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------- |
| BUG-01 | Registration accepts an email address without `@`             | `tests/api/account.spec.ts` › registers with an email address without @       | Medium   |
| BUG-02 | The API adds an out-of-stock product to the cart              | `tests/api/cart.spec.ts` › When the product is out of stock…                  | Medium   |
| BUG-03 | Payment check reports success for a non-existing payment type | `tests/api/checkout.spec.ts` › pays with a payment method that does not exist | Low      |

---

## BUG-01 · Registration accepts an email address without `@`

**Endpoint:** `POST https://api.practicesoftwaretesting.com/users/register`

**Steps to reproduce**

1. Send a valid registration body with a unique email → `201` (control).
2. Send the same body with `"email": "not-an-email"`.

**Actual result:** `201 Created`, the account is stored with `email: "not-an-email"`.

**Expected result:** `422` with a validation error on the `email` field. Other fields of the same request are
validated (password strength → `422`, age under 18 → `422`, duplicate email → `409`), so only the email format check
is missing.

**Impact:** accounts that can never receive a password-reset email; dirty customer data.

## BUG-02 · The API adds an out-of-stock product to the cart

**Endpoint:** `POST https://api.practicesoftwaretesting.com/carts/{cartId}`

**Steps to reproduce**

1. `POST /carts` → `201`, note the cart id.
2. `POST /carts/{cartId}` with `{"product_id": "<in-stock product>", "quantity": 1}` → `200` (control).
3. Create a new cart and add an out-of-stock product (`in_stock: false`, e.g. _Long Nose Pliers_).

**Actual result:** `200 {"result": "item added or updated"}` and the item is in the cart.

**Expected result:** the request is rejected (4xx) and the cart stays empty. The UI already enforces this rule (the
_Add to cart_ button is disabled for out-of-stock products, covered by `tests/e2e/catalog.spec.ts`), but the rule is
missing in the API, so any client that calls the API directly can order stock that does not exist.

## BUG-03 · Payment check reports success for a non-existing payment type

**Endpoint:** `POST https://api.practicesoftwaretesting.com/payment/check`

**Steps to reproduce**

1. Send `{"payment_method": "bank-transfer", "payment_details": {...}}` → `200 "Payment was successful"` (control).
2. Send `{"payment_method": "crypto-coins", "payment_details": {}}`.

**Actual result:** `200 {"message": "Payment was successful"}`.

**Expected result:** `422`, as `POST /invoices` already does for the same value (`The selected payment method is
invalid.`). The two endpoints disagree about which payment methods exist.

**Impact:** low for real customers (the UI only offers valid methods), but a client relying on this check would treat
an invalid payment as paid.
