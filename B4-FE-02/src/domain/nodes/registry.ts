import type { RunContext, SimulateInput, SimulateResult } from '../simulation/types';
import type { ConfigByKind, NodeKind } from '../types';

import { actionDefinition, type ActionSpecConfig } from './action';
import { conditionDefinition, type ConditionSpecConfig } from './condition';
import type { ConfigIssue } from './configChecks';
import { delayDefinition, type DelaySpecConfig } from './delay';
import { triggerDefinition, type TriggerSpecConfig } from './trigger';

export interface NodeDefinition<TConfig, TSpecConfig> {
  label: string;
  acceptsInput: boolean;
  // The outputs a successful step leaves by. A node with more than one, like a condition with its
  // Yes and No branches, needs every one connected.
  outputHandles: readonly string[];
  // An extra output for a step that can fail, such as an API call answering 500. A failed step
  // leaves by it when it's connected; otherwise the run stops there.
  failureHandle?: string;
  // Names for outputs, used on the canvas and in messages.
  outputLabels?: Readonly<Record<string, string>>;
  createDefaultConfig: () => TConfig;
  validateConfig: (config: TConfig) => ConfigIssue[];
  // Example of the data the node adds to a run, so later steps can be offered its fields.
  describeOutput: (config: TConfig) => unknown;
  // Variable paths the node reads, such as trigger.order.id, so they can be checked.
  collectReferences: (config: TConfig) => string[];
  // The exported config holds only what an orchestrator needs to run the step. Importing fills
  // the design-time settings, such as test data, with defaults.
  toSpecConfig: (config: TConfig) => TSpecConfig;
  fromSpecConfig: (specConfig: TSpecConfig) => TConfig;
  // What the node does in a simulated run. Nothing is called for real.
  simulate: (input: SimulateInput<TConfig>) => SimulateResult;
}

export interface SpecConfigByKind {
  trigger: TriggerSpecConfig;
  condition: ConditionSpecConfig;
  action: ActionSpecConfig;
  delay: DelaySpecConfig;
}

// Keyed by kind, so TypeScript complains if a node type is missing.
export const nodeDefinitions: {
  [TKind in NodeKind]: NodeDefinition<ConfigByKind[TKind], SpecConfigByKind[TKind]>;
} = {
  trigger: triggerDefinition,
  condition: conditionDefinition,
  action: actionDefinition,
  delay: delayDefinition,
};

/** Every output a node has: the outputs a successful step leaves by, then the failure output. */
export function listOutputHandles(kind: NodeKind): string[] {
  const { outputHandles, failureHandle } = nodeDefinitions[kind];
  return failureHandle ? [...outputHandles, failureHandle] : [...outputHandles];
}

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

export function toNodeSpecConfig<TKind extends NodeKind>(
  node: NodeSettings<TKind>,
): SpecConfigByKind[TKind] {
  return nodeDefinitions[node.kind].toSpecConfig(node.config);
}

export function nodeConfigFromSpec<TKind extends NodeKind>(
  kind: TKind,
  specConfig: SpecConfigByKind[TKind],
): ConfigByKind[TKind] {
  return nodeDefinitions[kind].fromSpecConfig(specConfig);
}

export function simulateNode<TKind extends NodeKind>(
  node: NodeSettings<TKind>,
  context: RunContext,
  nowMs: number,
): SimulateResult {
  return nodeDefinitions[node.kind].simulate({ config: node.config, context, nowMs });
}
