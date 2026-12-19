# davis-miluss-final-task

Playwright tests for https://automationexercise.com (UI shopping flow and products API).

## Run

```bash
npm ci
npx playwright install chromium
npm test
npm run allure:generate && npm run allure:open
```

## Notes

- Site search also matches the category, so "dress" can return items like "Patch Gown". Search tests accept a name or category match.
- The products page is server-rendered and never calls `/api/productsList`, so the grid wait uses the `/products` response.
- The confirmation page has no order ID text; the test checks the number in the `/payment_done/` URL and the invoice link.
- The cart page has no overall total, so line totals are summed.
- The site sometimes returns 503 under load, hence 2 workers and 2 retries.
