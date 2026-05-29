import { RepairState, TestResult } from '../../types/index.js';
import { PlaywrightRunner } from '../../services/index.js';

const playwrightRunner = new PlaywrightRunner();

export async function runPlaywright(state: RepairState): Promise<Partial<RepairState>> {
  if (!state.tempSpecPath) {
    throw new Error('No temp spec path available');
  }

  if (!state.specId) {
    throw new Error('No specId available');
  }

  const testResult = await playwrightRunner.runTest(state.tempSpecPath, state.specId);

  return {
    testResult,
  };
}
