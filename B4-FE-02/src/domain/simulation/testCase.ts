import { z } from 'zod';

import type { SimulationStatus } from './types';

// Where a run ended and how.
const runEndSchema = z.object({
  nodeId: z.string(),
  status: z.enum([
    'completed',
    'failed',
    'step_limit_reached',
  ]) satisfies z.ZodType<SimulationStatus>,
});

export type RunEnd = z.infer<typeof runEndSchema>;

// A named mock event, saved so a run can be repeated. The event is kept as it was typed. The
// expected result is saved from an earlier run, like a snapshot; older test cases have none.
export const testCaseSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  event: z.string(),
  expected: runEndSchema.optional(),
});

export type TestCase = z.infer<typeof testCaseSchema>;
