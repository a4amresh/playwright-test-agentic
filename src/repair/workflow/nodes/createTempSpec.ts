import { RepairState } from '../../types/index.js';
import { ensureDirectoryExists, writeFile, joinPath, getCwd, generateId } from '../../utils/index.js';

export async function createTempSpec(state: RepairState): Promise<Partial<RepairState>> {
  const tempDir = joinPath(getCwd(), 'temp-specs');
  await ensureDirectoryExists(tempDir);

  const specId = generateId();
  const tempSpecPath = joinPath(tempDir, `test-${specId}.spec.ts`);

  await writeFile(tempSpecPath, state.testContent);

  return {
    specId,
    tempSpecPath,
  };
}
