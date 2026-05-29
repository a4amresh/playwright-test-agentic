import { readFile } from '../utils/index.js';

export interface TraceMetadata {
  tracePath: string;
  startTime: number;
  endTime: number;
  errorContextPath?: string;
  videoPath?: string;
  snapshotPath?: string;
  attachments: Record<string, string>;
}

export interface FailureInfo {
  assertion: string;
  errorStack: string;
  domSnapshot: string;
  currentUrl: string;
  accessibilitySnapshot: string;
  traceMetadata: TraceMetadata;
}

export class ArtifactCollector {
  async collectFailureInfo(jsonReportPath: string): Promise<FailureInfo> {
    const reportContent = await readFile(jsonReportPath);
    const report = JSON.parse(reportContent);

    const failedTestResult = this.findFailedTestResult(report);
    if (!failedTestResult) {
      throw new Error('No failed test found in report');
    }

    const errorObj = (failedTestResult.errors && failedTestResult.errors[0]) || failedTestResult.error || {};
    const errorStack = errorObj.stack || errorObj.message || 'No stack trace available';
    const assertion = errorObj.message || 'Unknown assertion failure';

    const { tracePath, errorContextPath, videoPath, snapshotPath, attachments } = 
      this.extractAttachments(failedTestResult);

    const domSnapshot = this.extractRelevantDomFragment(failedTestResult);
    const currentUrl = this.extractCurrentUrl(failedTestResult);
    const accessibilitySnapshot = this.extractAccessibilityInfo(failedTestResult);

    return {
      assertion,
      errorStack,
      domSnapshot,
      currentUrl,
      accessibilitySnapshot,
      traceMetadata: {
        tracePath,
        errorContextPath,
        videoPath,
        snapshotPath,
        attachments,
        startTime: failedTestResult.startTime || Date.now(),
        endTime: failedTestResult.endTime || Date.now(),
      },
    };
  }

  private findFailedTestResult(node: any): any {
    if (!node) return null;
    
    if (Array.isArray(node.results)) {
      for (const result of node.results) {
        if (result.status === 'failed' || result.status === 'timedOut' || result.status === 'unexpected') {
          return result;
        }
      }
    }
    
    if (Array.isArray(node.tests)) {
      for (const test of node.tests) {
        const found = this.findFailedTestResult(test);
        if (found) return found;
      }
    }
    
    if (Array.isArray(node.specs)) {
      for (const spec of node.specs) {
        const found = this.findFailedTestResult(spec);
        if (found) return found;
      }
    }
    
    if (Array.isArray(node.suites)) {
      for (const suite of node.suites) {
        const found = this.findFailedTestResult(suite);
        if (found) return found;
      }
    }
    
    return null;
  }

  private extractAttachments(failedTestResult: any) {
    let tracePath = '';
    let errorContextPath = '';
    let videoPath = '';
    let snapshotPath = '';
    let attachments: Record<string, string> = {};
    
    if (Array.isArray(failedTestResult.attachments)) {
      for (const att of failedTestResult.attachments) {
        if (att.name && att.path) {
          attachments[att.name] = att.path;
          if (att.name.toLowerCase().includes('trace') && att.path.endsWith('.zip')) {
            tracePath = att.path;
          }
          if (att.name.toLowerCase().includes('error-context')) {
            errorContextPath = att.path;
          }
          if (att.name.toLowerCase().includes('video')) {
            videoPath = att.path;
          }
          if (att.name.toLowerCase().includes('snapshot')) {
            snapshotPath = att.path;
          }
        }
      }
    }
    
    return { tracePath, errorContextPath, videoPath, snapshotPath, attachments };
  }

  private extractRelevantDomFragment(failedTest: any): string {
    const attachments = failedTest.attachments || [];
    const domAttachment = attachments.find((a: any) => a.name === 'trace' || a.name === 'snapshot');
    
    if (domAttachment?.path) {
      return `DOM snapshot available at: ${domAttachment.path}`;
    }

    return '<div>DOM snapshot not available</div>';
  }

  private extractCurrentUrl(failedTest: any): string {
    const attachments = failedTest.attachments || [];
    const urlAttachment = attachments.find((a: any) => a.name === 'video' || a.contentType === 'video/webm');
    
    if (failedTest.err?.message) {
      const urlMatch = failedTest.err.message.match(/https?:\/\/[^\s]+/);
      if (urlMatch) {
        return urlMatch[0];
      }
    }

    return 'unknown';
  }

  private extractAccessibilityInfo(failedTest: any): string {
    return 'Accessibility tree: [simplified for token optimization]';
  }
}
