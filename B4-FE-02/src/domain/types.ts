import { z } from 'zod';

import { actionConfigSchema } from './nodes/action';
import { conditionConfigSchema } from './nodes/condition';
import { delayConfigSchema } from './nodes/delay';
import { triggerConfigSchema } from './nodes/trigger';

export const nodeKinds = ['trigger', 'condition', 'action', 'delay'] as const;

export type NodeKind = (typeof nodeKinds)[number];

export function isNodeKind(value: unknown): value is NodeKind {
  return typeof value === 'string' && (nodeKinds as readonly string[]).includes(value);
}

const positionSchema = z.object({ x: z.number(), y: z.number() });

function workflowNodeSchemaFor<TKind extends NodeKind, TConfig extends z.ZodType>(
  kind: TKind,
  configSchema: TConfig,
) {
  return z.object({
    id: z.string().min(1),
    kind: z.literal(kind),
    name: z.string(),
    description: z.string().optional(),
    config: configSchema,
    position: positionSchema,
  });
}

export const workflowNodeSchema = z.discriminatedUnion('kind', [
  workflowNodeSchemaFor('trigger', triggerConfigSchema),
  workflowNodeSchemaFor('condition', conditionConfigSchema),
  workflowNodeSchemaFor('action', actionConfigSchema),
  workflowNodeSchemaFor('delay', delayConfigSchema),
]);

export const workflowEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string(),
  target: z.string(),
  // The output the edge leaves from: 'out', or 'true' / 'false' for conditions.
  sourceHandle: z.string(),
});

export const workflowSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  description: z.string().optional(),
  nodes: z.array(workflowNodeSchema),
  edges: z.array(workflowEdgeSchema),
});

export type Position = z.infer<typeof positionSchema>;
export type WorkflowNode = z.infer<typeof workflowNodeSchema>;
export type WorkflowEdge = z.infer<typeof workflowEdgeSchema>;
export type Workflow = z.infer<typeof workflowSchema>;

export type WorkflowNodeOf<TKind extends NodeKind> = Extract<WorkflowNode, { kind: TKind }>;
export type ConfigByKind = { [TKind in NodeKind]: WorkflowNodeOf<TKind>['config'] };
