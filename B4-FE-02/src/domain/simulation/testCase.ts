import { z } from 'zod';

// A named mock event, saved so a run can be repeated. The event is kept as it was typed.
export const testCaseSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  event: z.string(),
});

export type TestCase = z.infer<typeof testCaseSchema>;
