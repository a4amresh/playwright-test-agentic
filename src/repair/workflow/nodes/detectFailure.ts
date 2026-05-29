import { RepairState } from '../../types/index.js';

export async function detectFailure(state: RepairState): Promise<Partial<RepairState>> {
  return {
    testResult: state.testResult,
  };
}
