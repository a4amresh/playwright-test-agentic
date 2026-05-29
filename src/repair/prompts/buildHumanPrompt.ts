export interface FailureContext {
  testContent: string;
  assertion: string;
  errorStack: string;
  currentUrl: string;
  domSnapshot: string;
  accessibilitySnapshot: string;
}

export function buildHumanPrompt(context: FailureContext): string {
  return `Playwright Test Failure Analysis

Original Test:
${context.testContent}

Failure Details:

Assertion:
${context.assertion}

Error Stack:
${context.errorStack}

Current URL:
${context.currentUrl}

DOM Snapshot:
${context.domSnapshot}

Accessibility Snapshot:
${context.accessibilitySnapshot}

Task:

1. Identify the root cause of the failure.
2. Determine the smallest safe change required.
3. Preserve the original test intent.
4. Repair only the code necessary to fix the failure.
5. Return the complete repaired Playwright test.
`;
}
