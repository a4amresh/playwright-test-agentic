import { RepairState, TestResult } from '../../types/index.js';
import { PlaywrightRunner } from '../../services/index.js';

const playwrightRunner = new PlaywrightRunner();

export async function reRunPlaywright(state: RepairState): Promise<Partial<RepairState>> {
  if (!state.tempSpecPath) {
    throw new Error('No temp spec path available');
  }

  const testResult = await playwrightRunner.runTest(state.tempSpecPath, state.specId!);

  return {
    testResult,
    iterations: state.iterations + 1,
  };
}
