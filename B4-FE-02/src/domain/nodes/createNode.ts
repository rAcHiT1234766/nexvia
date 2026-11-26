import { createId } from '@/lib/ids';

import { workflowNodeSchema, type NodeKind, type Position, type WorkflowNode } from '../types';

import { nodeDefinitions } from './registry';

/**
 * Creates a node of the given kind with its default config. Parsing pairs the dynamic `kind`
 * with the matching config type, and fails loudly if a default ever drifts from its schema.
 */
export function createNode(kind: NodeKind, name: string, position: Position): WorkflowNode {
  return workflowNodeSchema.parse({
    id: createId('n'),
    kind,
    name,
    config: nodeDefinitions[kind].createDefaultConfig(),
    position,
  });
}
