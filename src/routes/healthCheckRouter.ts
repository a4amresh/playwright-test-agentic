import { Router, Response } from 'express';
const router = Router();


router.get('/', (_, res: Response) => res.json({ status: 'ok' }));

export { router as healthCheckRouter };
