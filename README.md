# Playwright API & E2E tests — Toolshop

[![Playwright tests](https://github.com/marina-biro/toolshop-playwright-tests/actions/workflows/playwright.yml/badge.svg)](https://github.com/marina-biro/toolshop-playwright-tests/actions/workflows/playwright.yml)

Automated API and end-to-end tests for [Toolshop](https://practicesoftwaretesting.com), a public web shop built for
practising test automation (Angular front end, Laravel REST API).

**45 tests** · 37 API · 8 E2E · TypeScript · Playwright · GitHub Actions · **3 real bugs found and documented**

## What is covered

| Area             | API                                                                                                    | E2E                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Customer account | login, account lock after 3 failed attempts, registration rules, logout invalidates token, 401 / 403   | sign in, wrong password message                        |
| Catalogue        | search, empty search, filter by category / brand, sort by price, pagination without gaps or duplicates | search results page, out-of-stock product page         |
| Cart             | add, change quantity, remove, invalid product / quantity, out-of-stock product                         | quantity and total in the cart                         |
| Favorites        | add, duplicate, privacy between customers, guest access                                                | guest is asked to sign in, favorite appears in account |
| Checkout         | invoice lines and total, another customer cannot open the invoice, address validation, payment check   | full checkout with bank transfer                       |

The HTML report reads like a specification, because every title says who does what and what is expected:

```
Customer account › When a customer enters a wrong password three times, the account is locked even for the right password
Checkout › When another customer opens someone else's invoice, it is not found
Shopping › When a signed-in customer pays by bank transfer, the order is confirmed with an invoice number
```

## Test strategy

**Every check at the lowest level where it still makes sense.**

- **API tests** carry most of the suite: they are fast, stable and can check things a user never sees — that another
  customer cannot open my invoice, that a logged-out token is really dead, that pages of the catalogue neither overlap
  nor skip products.
- **E2E tests** cover only what needs a browser: a disabled _Add to cart_ button, messages shown to the user, and one
  complete purchase.
- **Validation rules** get one representative case per rule (a too short password, an under-age customer, a quantity
  of 0). Exhaustive value lists belong in the application's unit tests, not in a slow end-to-end suite.

**Independent, parallel tests on a shared public site.**

- Every test that changes state registers its **own customer** through the API instead of using the shared demo
  accounts, so tests can run in parallel and other people using the demo cannot break them.
- Products are **chosen at run time** (`productInStock`, `productOutOfStock` fixtures) instead of hard-coded IDs: stock
  on the demo changes, and a test should not fail because somebody bought the last pair of pliers.
- UI tests that need a signed-in customer get the token through the API and put it into the browser storage — the
  sign-in form itself is tested once, in its own test.

**Known bugs stay visible.** A test for a known bug asserts the correct behaviour and is marked with
`test.fail(...)` and a bug ID. The suite stays green, and the day the bug is fixed the test reports an unexpected pass.

## Bugs found

| ID                                                                                                 | Bug                                                                      |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [BUG-01](docs/known-bugs.md#bug-01--registration-accepts-an-email-address-without-)                | Registration accepts an email address without `@`                        |
| [BUG-02](docs/known-bugs.md#bug-02--the-api-adds-an-out-of-stock-product-to-the-cart)              | The API adds an out-of-stock product to the cart (only the UI blocks it) |
| [BUG-03](docs/known-bugs.md#bug-03--payment-check-reports-success-for-a-non-existing-payment-type) | Payment check reports success for a payment method that does not exist   |

Full reports with steps, actual and expected results are in [docs/known-bugs.md](docs/known-bugs.md).

## Project structure

```
config/
  constants.ts          URLs, demo accounts, limits
  testData.ts           data-driven cases (invalid registrations, cart items, payment methods)
  texts.json            messages the API and the UI return
  selectors/            data-test values per page
services/
  api/apiHelper.ts      API calls and data seeding (seedNewCustomer, createCartWith, findProductInStock…)
  pages/                page objects: locators as methods, user actions, no assertions
  fixtures.ts           page objects and run-time products as Playwright fixtures
tests/
  api/                  account, products, cart, favorites, checkout
  e2e/                  sign-in, catalogue, shopping
docs/known-bugs.md      bug reports
CODE-STANDARDS.md       conventions used in this project
```

## Running the tests

Requires Node.js 20+.

```bash
npm ci
npx playwright install chromium

npm test            # everything
npm run test:api    # API only
npm run test:e2e    # E2E only
npm run report      # open the HTML report
```

Quality gates, also run in CI before the tests:

```bash
npm run lint
npm run typecheck
npm run format:check
```

Locally the suite runs against the public site. `WEB_URL` and `API_URL` environment variables point it at another
Toolshop instance instead, for example one started with Docker.

## Continuous integration

[`.github/workflows/playwright.yml`](.github/workflows/playwright.yml) runs on every push and pull request and every
weekday morning:

1. lint, type check and formatting check
2. starts its **own Toolshop instance** with Docker Compose from the
   [official source](https://github.com/testsmith-io/practice-software-testing), pinned to one commit, and seeds the
   database
3. a smoke check (`/products`, `/users/me`) stops the build with the API's error message if the instance is broken
4. runs all tests against `localhost`; failures are shown as annotations on the run page and the HTML report is
   uploaded as a build artifact

**Why not the public site?** Cloudflare shows a bot check to requests from cloud data centres on the account pages,
so browser tests from GitHub's runners would fail for reasons that have nothing to do with the shop. A private
instance also gives every run the same seeded data, and the suite cannot disturb other people using the demo.
