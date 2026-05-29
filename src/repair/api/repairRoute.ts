import { Router, Request, Response } from 'express';
import { runRepairWorkflow } from '../workflow/index.js';

const router = Router();

interface RepairTestRequest {
  testContent: string;
}

router.post('/', async (req: Request, res: Response) => {
  try {
    const { testContent }: RepairTestRequest = req.body;

    if (!testContent) {
      return res.status(400).json({ error: 'testContent is required' });
    }

    console.log('Repairing test with content length:', testContent.length);

    const result = await runRepairWorkflow(testContent);

    res.json({
      success: true,
      // originalTest: testContent,
      repairedTest: result.fixedTestContent,
      repairs: result.repairs,
      iterations: result.iterations,
    });
  } catch (error) {
    console.error('Repair test error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export { router as repairRouter };
