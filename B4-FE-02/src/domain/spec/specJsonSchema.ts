import { z } from 'zod';

import { workflowSpecSchema } from './specSchema';

/** The published JSON Schema, generated from the Zod schema so the two can't drift apart. */
export function buildSpecJsonSchema() {
  return z.toJSONSchema(workflowSpecSchema);
}
