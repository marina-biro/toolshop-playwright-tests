# Code standards

## Structure

- **Page Object Model.** Every page or component has a class in `services/pages/`. Locators are methods that return a
  `Locator`, so the element is looked up only when it is used. Methods describe user actions (`addToCart()`,
  `payByBankTransfer()`).
- **Assertions live only in test files.** Page objects and helpers act and return data; tests decide what is correct.
- **Selectors** are stored in `config/selectors/*.json` as plain `data-test` values and used through `getByTestId()`
  (the project sets `testIdAttribute: 'data-test'`).
- **Texts** the application shows or returns go to `config/texts.json`; **test data** goes to `config/testData.ts`.
- **API helpers** (`services/api/apiHelper.ts`) have intention-revealing names (`seedNewCustomer`, `createCartWith`)
  and are used to prepare data for UI tests too.

## Choosing the test level

Each check is covered at the lowest level where it still makes sense:

| Level     | What belongs there                                                                        |
| --------- | ----------------------------------------------------------------------------------------- |
| Unit (BE) | Pure validation and logic: every invalid field value, every boundary                      |
| API       | Rules that need the running system: auth, ownership, state across requests, the contract  |
| E2E (UI)  | What only a user can see: disabled buttons, messages, a full checkout through the browser |

For validation rules the API suite keeps **one representative case per rule**; exhaustive value lists belong in unit
tests of the application.

## Test titles

Titles read like a small specification in the report: `When <who does what>, <what we expect>`.

- State the **correct** behaviour, never the bug ("…is rejected with 422", not "…returns 200").
- Use domain actors: guest, customer, another customer.
- Shared context goes into `test.describe` so the title only carries what differs.
- Data-driven titles must read naturally for every row.

## Known bugs

A test that fails because of a known bug keeps its assertions for the correct behaviour and is marked with
`test.fail(condition, 'Known bug BUG-xx: …')`. The bug is documented in `docs/known-bugs.md`. When the bug is fixed the
test reports an unexpected pass, and the marker is removed.

## Test data

Tests never depend on shared demo accounts for anything they change. Each stateful test registers its own customer
through the API, so tests can run in parallel and other users of the public demo cannot break them.

## Async and lint rules

- Every function that returns a promise is `async`; every promise is awaited (`@typescript-eslint/no-floating-promises`).
- No `console.log` in committed code; use `test.step()` to structure long flows.
- No explanatory comments: extract a well-named function or constant instead.
- `npm run lint`, `npm run typecheck` and `npm run format:check` must pass before a commit.
