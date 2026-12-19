# davis-miluss-final-task

Playwright tests for https://automationexercise.com (UI shopping flow and products API).

## Run

```bash
npm ci
npx playwright install chromium
npm test
npm run allure:generate && npm run allure:open
```

## Run by tag

| Tag           | Tests                                    |
| ------------- | ---------------------------------------- |
| `@smoke`      | P1: TC-SHOP-001, 002, 003, 004, 006, 007 |
| `@regression` | P2: TC-SHOP-005, 008, 009, 010           |
| `@ui`         | Browser tests                            |
| `@api`        | TC-SHOP-006, 007, 008                    |
| `@checkout`   | TC-SHOP-001                              |
| `@search`     | TC-SHOP-002, 007, 008                    |
| `@cart`       | TC-SHOP-003, 004                         |
| `@product`    | TC-SHOP-005                              |
| `@newsletter` | TC-SHOP-009                              |
| `@auth`       | TC-SHOP-010                              |

```bash
npx playwright test --grep @smoke
npx playwright test --grep @api
npx playwright test --grep "@ui.*@cart"
npx playwright test --grep-invert @api
```

## Notes

- Site search also matches the category, so "dress" can return items like "Patch Gown". Search tests accept a name or category match.
- The products page is server-rendered and never calls `/api/productsList`, so the grid wait uses the `/products` response.
- The confirmation page shows no order ID, so TC-SHOP-001 does not check one.
- The cart page has no overall total, so line totals are summed.
- The site sometimes returns 503 under load, hence 2 workers and 2 retries.
