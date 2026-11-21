import type { ConfigByKind, NodeKind } from '../types';

import { actionDefinition } from './action';
import { conditionDefinition } from './condition';
import { delayDefinition } from './delay';
import { triggerDefinition } from './trigger';

export interface NodeDefinition<TConfig> {
  label: string;
  acceptsInput: boolean;
  outputHandles: readonly string[];
  createDefaultConfig: () => TConfig;
}

// Keyed by kind, so TypeScript complains if a node type is missing.
export const nodeDefinitions: { [TKind in NodeKind]: NodeDefinition<ConfigByKind[TKind]> } = {
  trigger: triggerDefinition,
  condition: conditionDefinition,
  action: actionDefinition,
  delay: delayDefinition,
};
