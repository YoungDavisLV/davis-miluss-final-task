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

- Site search also matches the category, so "dress" and "top" return items without the word in their name. TC-SHOP-002 and TC-SHOP-007 search "jeans" instead, where every result matches by name.
- The products page is server-rendered and never calls `/api/productsList`, so the grid wait uses the `/products` response.
- The confirmation page shows no order ID, so TC-SHOP-001 does not check one.
- The cart page shows no overall total, so TC-SHOP-003 does not check one.
- The site sometimes returns 503 under load, hence 2 workers and 2 retries.
