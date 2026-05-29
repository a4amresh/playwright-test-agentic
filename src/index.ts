// Load environment variables from .env file
import 'dotenv/config';
import express from 'express';
import { repairRouter } from './repair/index.js';
import { healthCheckRouter } from './routes/healthCheckRouter.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/health', healthCheckRouter);
app.use('/repair-test', repairRouter);

app.listen(PORT, () => {
  console.log(`Agentic Playwright Test Repair Server running on port ${PORT}`);
});
