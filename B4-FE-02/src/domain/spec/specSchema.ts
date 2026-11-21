import { z } from 'zod';

import { actionSpecConfigSchema } from '../nodes/action';
import { conditionSpecConfigSchema } from '../nodes/condition';
import { delaySpecConfigSchema } from '../nodes/delay';
import { triggerSpecConfigSchema } from '../nodes/trigger';
import type { NodeKind } from '../types';

import { listNextTargets, nextSchemaFor } from './next';

export const SPEC_VERSION = '1.0.0';

function specNodeSchemaFor<TKind extends NodeKind, TConfig extends z.ZodType>(
  kind: TKind,
  configSchema: TConfig,
) {
  return z.object({
    id: z.string().min(1),
    type: z.literal(kind),
    name: z.string(),
    description: z.string().optional(),
    config: configSchema,
    next: nextSchemaFor(kind),
  });
}

const specNodeSchema = z.discriminatedUnion('type', [
  specNodeSchemaFor('trigger', triggerSpecConfigSchema),
  specNodeSchemaFor('condition', conditionSpecConfigSchema),
  specNodeSchemaFor('action', actionSpecConfigSchema),
  specNodeSchemaFor('delay', delaySpecConfigSchema),
]);

export type SpecNode = z.infer<typeof specNodeSchema>;

const positionSchema = z.object({ x: z.number(), y: z.number() });

// Links between nodes can't be expressed in JSON Schema, so they're checked here instead.
function checkLinks(
  { entryNodeId, nodes }: { entryNodeId: string; nodes: SpecNode[] },
  context: z.RefinementCtx,
) {
  const typeById = new Map<string, NodeKind>();
  nodes.forEach(({ id, type }, index) => {
    if (typeById.has(id)) {
      context.addIssue({
        code: 'custom',
        path: ['nodes', index, 'id'],
        message: `"${id}" is used by more than one node.`,
      });
    }
    typeById.set(id, type);
  });

  // An empty id is already reported by the schema itself.
  const entryType = typeById.get(entryNodeId);
  if (entryNodeId !== '' && entryType !== 'trigger') {
    const message = entryType
      ? `The entry node "${entryNodeId}" is a ${entryType}, but it must be a trigger.`
      : `The entry node "${entryNodeId}" isn't one of the nodes.`;
    context.addIssue({ code: 'custom', path: ['entryNodeId'], message });
  }

  nodes.forEach(({ type, next }, index) => {
    for (const [, target] of listNextTargets(type, next)) {
      if (target !== null && !typeById.has(target)) {
        context.addIssue({
          code: 'custom',
          path: ['nodes', index, 'next'],
          message: `"${target}" isn't one of the nodes.`,
        });
      }
    }
  });
}

export const workflowSpecSchema = z
  .object({
    specVersion: z.literal(SPEC_VERSION),
    id: z.string().min(1),
    name: z.string(),
    description: z.string().optional(),
    version: z
      .int()
      .min(1)
      .optional()
      .describe(
        "The saved version this file matches. Left out when the workflow had changes that weren't in a version.",
      ),
    exportedAt: z.iso.datetime(),
    entryNodeId: z.string().min(1).describe('The id of the trigger that starts the workflow.'),
    nodes: z.array(specNodeSchema),
    layout: z
      .record(z.string(), positionSchema)
      .optional()
      .describe('Canvas positions by node id. Only the editor uses them.'),
  })
  .superRefine(checkLinks)
  .meta({
    title: 'FlowCanvas workflow spec',
    description:
      'A workflow exported from FlowCanvas, ready for an orchestrator to run. See docs/WORKFLOW_SPEC.md.',
  });

export type WorkflowSpec = z.infer<typeof workflowSpecSchema>;
