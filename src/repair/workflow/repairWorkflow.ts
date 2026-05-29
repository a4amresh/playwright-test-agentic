import { StateGraph, END, START, Annotation, MemorySaver } from '@langchain/langgraph';
import { RepairState, WorkflowResult } from '../types/index.js';
import {
  receiveInput,
  createTempSpec,
  runPlaywright,
  detectFailure,
  collectArtifacts,
  repairAgent,
  modifyTest,
  reRunPlaywright,
} from './nodes/index.js';

const StateAnnotation = Annotation.Root({
  testContent: Annotation<string>({
    reducer: (x: string, y?: string) => y ?? x,
    default: () => '',
  }),
  specId: Annotation<string | null>({
    reducer: (x: string | null, y?: string | null) => y ?? x,
    default: () => null
  }),
  tempSpecPath: Annotation<string | null>({
    reducer: (x: string | null, y?: string | null) => y ?? x,
    default: () => null,
  }),
  testResult: Annotation<any>({
    reducer: (x: any, y?: any) => y ?? x,
    default: () => null,
  }),
  failureInfo: Annotation<any>({
    reducer: (x: any, y?: any) => y ?? x,
    default: () => null,
  }),
  repairedTestContent: Annotation<string | null>({
    reducer: (x: string | null, y?: string | null) => y ?? x,
    default: () => null,
  }),
  repairs: Annotation<string[]>({
    reducer: (x: string[], y?: string[]) => y ?? x,
    default: () => [],
  }),
  iterations: Annotation<number>({
    reducer: (x: number, y?: number) => y ?? x,
    default: () => 0,
  }),
  maxIterations: Annotation<number>({
    reducer: (x: number, y?: number) => y ?? x,
    default: () => 3,
  }),
});

// TODO: Use this type in the workflow
type NodeName = 'receiveInput' | 'createTempSpec' | 'runPlaywright' | 'detectFailure' | 'collectArtifacts' | 'repairAgent' | 'modifyTest' | 'reRunPlaywright';

export async function runRepairWorkflow(testContent: string): Promise<WorkflowResult> {
  const workflow = new StateGraph(StateAnnotation)
  .addNode('receiveInput', receiveInput)
  .addNode('createTempSpec', createTempSpec)
  .addNode('runPlaywright', runPlaywright)
  .addNode('detectFailure', detectFailure)
  .addNode('collectArtifacts', collectArtifacts)
  .addNode('repairAgent', repairAgent)
  .addNode('modifyTest', modifyTest)
  .addNode('reRunPlaywright', reRunPlaywright);
  
  workflow.addEdge(START, 'receiveInput')
  .addEdge('receiveInput', 'createTempSpec')
  .addEdge('createTempSpec', 'runPlaywright')
  .addEdge('runPlaywright', 'detectFailure');

  workflow.addConditionalEdges(
    'detectFailure',
    (state: RepairState) => {
      if (state.testResult?.passed) {
        return 'success';
      }
      return 'failed';
    },
    {
      success: END,
      failed: 'collectArtifacts',
    }
  );

  workflow.addEdge('collectArtifacts', 'repairAgent');
  workflow.addEdge('repairAgent', 'modifyTest');
  workflow.addEdge('modifyTest', 'reRunPlaywright');

  workflow.addConditionalEdges(
    'reRunPlaywright',
    (state: RepairState) => {
      if (state.testResult?.passed) {
        return 'success';
      }
      if (state.iterations >= state.maxIterations) {
        return 'maxIterations';
      }
      return 'retry';
    },
    {
      success: END,
      maxIterations: END,
      retry: 'detectFailure',
    }
  );

  const memory = new MemorySaver();
  const app = workflow.compile({ checkpointer: memory });
  const initialState: RepairState = {
    testContent,
    specId: null,
    tempSpecPath: null,
    testResult: null,
    failureInfo: null,
    repairedTestContent: null,
    repairs: [],
    iterations: 0,
    maxIterations: 3,
  };

  const result = await app.invoke(initialState, { configurable: { thread_id: 'test-repair-1' } });

  return {
    fixedTestContent: result.repairedTestContent || result.testContent,
    repairs: result.repairs,
    iterations: result.iterations,
  };
}
