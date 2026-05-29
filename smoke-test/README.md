# Smoke Test Instructions

This smoke test will:
- Run the repair workflow on a known failing Playwright test (with selector and typo errors)
- Print the original and repaired test code
- Show the repair suggestions and number of iterations

## How to run

1. Ensure your .env is configured with a valid Google API key
2. Run:

   npm run build
   node smoke-test/smoke.js

3. Review the output for correct repair suggestions and code transformation

## Debugging
- If the repaired test is the same as the original, check the repairAgent logic
- If there are errors, check the workflow and node logs
- You can edit smoke-test/failing.spec.ts to try other failure scenarios
