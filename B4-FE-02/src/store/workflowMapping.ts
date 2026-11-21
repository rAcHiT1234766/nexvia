import type { Edge, Node } from '@xyflow/react';

import type { ConfigByKind, NodeKind, Workflow, WorkflowEdge, WorkflowNode } from '@/domain/types';

// Spelled out per kind so generic code, like the inspector's forms, can keep a node's kind and
// config paired without casts.
export type FlowNodeDataByKind = {
  [TKind in NodeKind]: Pick<WorkflowNode, 'name' | 'description'> & {
    kind: TKind;
    config: ConfigByKind[TKind];
  };
};
export type FlowNodeData = FlowNodeDataByKind[NodeKind];
export type FlowNode = Node<FlowNodeData, NodeKind>;
export type FlowEdge = Edge & Pick<WorkflowEdge, 'sourceHandle'>;
export type WorkflowMeta = Omit<Workflow, 'nodes' | 'edges'>;

export interface FlowGraph {
  meta: WorkflowMeta;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

/**
 * The boundary between React Flow and the domain: drops canvas-only state such as selection
 * and measured sizes. Validation, simulation, versioning and export all start from this.
 */
export function toWorkflow({ meta, nodes, edges }: FlowGraph): Workflow {
  return {
    ...meta,
    nodes: nodes.map(({ id, data, position }) => ({
      id,
      ...data,
      position: { x: position.x, y: position.y },
    })),
    edges: edges.map(({ id, source, target, sourceHandle }) => ({
      id,
      source,
      target,
      sourceHandle,
    })),
  };
}

export function toFlowNode({ id, position, ...data }: WorkflowNode): FlowNode {
  return { id, type: data.kind, position, data };
}

export function fromWorkflow({ nodes, edges, ...meta }: Workflow): FlowGraph {
  return { meta, nodes: nodes.map(toFlowNode), edges };
}
