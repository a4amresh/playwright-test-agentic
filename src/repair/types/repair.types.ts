export interface RepairState {
  testContent: string;
  specId: string | null;
  tempSpecPath: string | null;
  testResult: TestResult | null;
  failureInfo: FailureInfo | null;
  repairedTestContent: string | null;
  repairs: string[];
  iterations: number;
  maxIterations: number;
}

export interface TestResult {
  passed: boolean;
  failed: boolean;
  error?: string;
  tracePath?: string;
  jsonReportPath?: string;
}

export interface FailureInfo {
  assertion: string;
  errorStack: string;
  domSnapshot: string;
  currentUrl: string;
  accessibilitySnapshot: string;
  traceMetadata: TraceMetadata;
}

export interface TraceMetadata {
  tracePath: string;
  startTime: number;
  endTime: number;
  errorContextPath?: string;
  videoPath?: string;
  snapshotPath?: string;
  attachments: any;
}

export interface WorkflowResult {
  fixedTestContent: string;
  repairs: string[];
  iterations: number;
}
