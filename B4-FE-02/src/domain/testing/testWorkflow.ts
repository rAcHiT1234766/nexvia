import { nodeDefinitions } from '../nodes/registry';
import {
  workflowNodeSchema,
  type ConfigByKind,
  type NodeKind,
  type Workflow,
  type WorkflowEdge,
  type WorkflowNode,
} from '../types';

// Helpers for domain tests. Nodes are named after their ids so expected messages stay readable.

export function testNode<TKind extends NodeKind>(
  id: string,
  kind: TKind,
  configChanges: Partial<ConfigByKind[TKind]> = {},
): WorkflowNode {
  const config = { ...nodeDefinitions[kind].createDefaultConfig(), ...configChanges };
  return workflowNodeSchema.parse({ id, kind, name: id, config, position: { x: 0, y: 0 } });
}

export function testEdge(source: string, target: string, sourceHandle = 'out'): WorkflowEdge {
  return { id: `${source}->${target}`, source, target, sourceHandle };
}

export function testWorkflow(nodes: WorkflowNode[], edges: WorkflowEdge[] = []): Workflow {
  return { id: 'wf_test', name: 'Test workflow', nodes, edges };
}
