import { nodeDefinitions } from '../nodes/registry';
import {
  workflowNodeSchema,
  type ConfigByKind,
  type NodeKind,
  type Workflow,
  type WorkflowEdge,
  type WorkflowNode,
} from '../types';
import { buildValidationContext, type ValidationContext } from '../validation/context';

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

export function testContext(nodes: WorkflowNode[], edges: WorkflowEdge[] = []): ValidationContext {
  return buildValidationContext(testWorkflow(nodes, edges));
}

// A one-field edit, such as raising an amount limit, for tests that compare versions.
export function withRuleValues(workflow: Workflow, value: string): Workflow {
  return {
    ...workflow,
    nodes: workflow.nodes.map((node) =>
      node.kind === 'condition'
        ? {
            ...node,
            config: {
              ...node.config,
              rules: node.config.rules.map((rule) => ({ ...rule, value })),
            },
          }
        : node,
    ),
  };
}
