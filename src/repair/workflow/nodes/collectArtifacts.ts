import { RepairState } from '../../types/index.js';
import { ArtifactCollector } from '../../services/index.js';

const artifactCollector = new ArtifactCollector();

export async function collectArtifacts(state: RepairState): Promise<Partial<RepairState>> {
  if (!state.testResult?.jsonReportPath) {
    throw new Error('No JSON report path available');
  }

  const failureInfo = await artifactCollector.collectFailureInfo(state.testResult.jsonReportPath);

  return {
    failureInfo,
  };
}
