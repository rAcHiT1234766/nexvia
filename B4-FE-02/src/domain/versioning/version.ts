import { z } from 'zod';

import { workflowSchema, type Workflow } from '../types';

import { diffWorkflows, hasDifferences } from './diffWorkflows';

// Each version keeps a full copy of the workflow, so the oldest are dropped to stay well inside
// the browser's storage limit.
export const MAX_VERSIONS = 100;

export const workflowVersionSchema = z.object({
  id: z.string().min(1),
  number: z.int().min(1),
  message: z.string().optional(),
  createdAt: z.iso.datetime(),
  snapshot: workflowSchema,
});

export type WorkflowVersion = z.infer<typeof workflowVersionSchema>;

/**
 * Whether the workflow differs from its latest version, using the same comparison as the diff
 * view so the two always agree. Before the first version, any step counts as a change.
 */
export function hasChangesSince(workflow: Workflow, latest: WorkflowVersion | undefined): boolean {
  return latest
    ? hasDifferences(diffWorkflows(latest.snapshot, workflow))
    : workflow.nodes.length > 0;
}
