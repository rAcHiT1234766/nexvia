import type { ComponentType } from 'react';

import type { NodeKind } from '@/domain/types';

import { ActionForm } from './ActionForm';
import { ConditionForm } from './ConditionForm';
import { DelayForm } from './DelayForm';
import { TriggerForm } from './TriggerForm';
import type { NodeFormProps } from './types';

// The inspector's side of the node registry: which settings form each node type uses.
export const nodeForms: { [TKind in NodeKind]: ComponentType<NodeFormProps<TKind>> } = {
  trigger: TriggerForm,
  condition: ConditionForm,
  action: ActionForm,
  delay: DelayForm,
};
