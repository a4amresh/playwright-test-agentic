// Load environment variables from .env file
import 'dotenv/config';
import { runRepairWorkflow } from '../src/repair/workflow/repairWorkflow';
import fs from 'fs/promises';

async function main() {
  // Load a sample failing Playwright test
  const testContent = await fs.readFile('./smoke-test/failing.spec.ts', 'utf-8');

  console.log('Running repair workflow on sample test...');
  const result = await runRepairWorkflow(testContent);

  console.log('--- Smoke Test Result ---');
  console.log('Original Test:\n', testContent);
  console.log('Repaired Test:\n', result.fixedTestContent);
  console.log('Repairs:', result.repairs);
  console.log('Iterations:', result.iterations);
}

main().catch(e => {
  console.error('Smoke test failed:', e);
  process.exit(1);
});
