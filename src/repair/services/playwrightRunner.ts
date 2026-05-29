import { exec } from 'child_process';
import { promisify } from 'util';
import { getCwd, joinPath, ensureDirectoryExists } from '../utils/index.js';

const execAsync = promisify(exec);

export interface PlaywrightTestResult {
  passed: boolean;
  failed: boolean;
  error?: string;
  jsonReportPath: string;
}

export class PlaywrightRunner {
  private configPath: string;
  private resultsDir: string;

  constructor() {
    this.configPath = joinPath(getCwd(), 'playwright.config.ts');
    this.resultsDir = joinPath(getCwd(), 'test-results');
  }

  async runTest(specPath: string, specId: string): Promise<PlaywrightTestResult> {
    await ensureDirectoryExists(this.resultsDir);
    const jsonReportPath = joinPath(this.resultsDir, `results-${specId}.json`);

    try {
      await execAsync(
        `PLAYWRIGHT_JSON_OUTPUT_NAME=${jsonReportPath} npx playwright test "${specPath}" --reporter=json --config=${this.configPath}`,
        { cwd: getCwd() }
      );

      return {
        passed: true,
        failed: false,
        jsonReportPath,
      };
    } catch (error: any) {
      return {
        passed: false,
        failed: true,
        error: error.message,
        jsonReportPath,
      };
    }
  }
}
