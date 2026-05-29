import { z } from 'zod';

export const RepairResponseSchema = z.object({
  repairDescription: z.string(),
  confidence: z.number().min(0).max(1),
  changes: z.array(
    z.object({
      type: z.string(),
      original: z.string(),
      updated: z.string(),
      reason: z.string(),
    }),
  ),
  repairedTestContent: z.string(),
});

export type RepairResponse = z.infer<typeof RepairResponseSchema>;
