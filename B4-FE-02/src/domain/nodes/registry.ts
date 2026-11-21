import type { ConfigByKind, NodeKind } from '../types';

import { actionDefinition } from './action';
import { conditionDefinition } from './condition';
import type { ConfigIssue } from './configChecks';
import { delayDefinition } from './delay';
import { triggerDefinition } from './trigger';

export interface NodeDefinition<TConfig> {
  label: string;
  acceptsInput: boolean;
  outputHandles: readonly string[];
  // Names for nodes whose outputs are branches, used on the canvas and in messages.
  outputLabels?: Readonly<Record<string, string>>;
  createDefaultConfig: () => TConfig;
  validateConfig: (config: TConfig) => ConfigIssue[];
  // Example of the data the node adds to a run, so later steps can be offered its fields.
  describeOutput: (config: TConfig) => unknown;
  // Variable paths the node reads, such as trigger.order.id, so they can be checked.
  collectReferences: (config: TConfig) => string[];
}

// Keyed by kind, so TypeScript complains if a node type is missing.
export const nodeDefinitions: { [TKind in NodeKind]: NodeDefinition<ConfigByKind[TKind]> } = {
  trigger: triggerDefinition,
  condition: conditionDefinition,
  action: actionDefinition,
  delay: delayDefinition,
};

// The generic keeps each node's kind and config paired, so no cast is needed.
interface NodeSettings<TKind extends NodeKind> {
  kind: TKind;
  config: ConfigByKind[TKind];
}

export function validateNodeConfig<TKind extends NodeKind>(node: NodeSettings<TKind>) {
  return nodeDefinitions[node.kind].validateConfig(node.config);
}

export function collectNodeReferences<TKind extends NodeKind>(node: NodeSettings<TKind>) {
  return nodeDefinitions[node.kind].collectReferences(node.config);
}

export function describeNodeOutput<TKind extends NodeKind>(node: NodeSettings<TKind>): unknown {
  return nodeDefinitions[node.kind].describeOutput(node.config);
}
