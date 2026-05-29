import { RepairState } from '../../types/index.js';
import { LLMRepairService } from '../../services/index.js';

const llmRepairService = new LLMRepairService();

export async function repairAgent(state: RepairState): Promise<Partial<RepairState>> {
  if (!state.failureInfo) {
    throw new Error("No failure info available");
  }

  const result = await llmRepairService.repair(
    {
      testContent: state.testContent,
      assertion: state.failureInfo.assertion,
      errorStack: state.failureInfo.errorStack,
      currentUrl: state.failureInfo.currentUrl,
      domSnapshot: state.failureInfo.domSnapshot,
      accessibilitySnapshot: state.failureInfo.accessibilitySnapshot,
    },
    state.repairs
  );

  return {
    repairs: result.repairs,
    repairedTestContent: result.repairedTestContent,
  };
}
