import { RepairState } from '../../types/index.js';

export async function receiveInput(state: RepairState): Promise<Partial<RepairState>> {
  return {
    testContent: state.testContent,
  };
}
