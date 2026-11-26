import { useMemo } from 'react';

import { listAvailableVariables, type VariableGroup } from '@/domain/variables';
import { useCurrentWorkflow } from '@/store/useCurrentWorkflow';

export function useAvailableVariables(nodeId: string): VariableGroup[] {
  const workflow = useCurrentWorkflow();
  return useMemo(() => listAvailableVariables(workflow, nodeId), [workflow, nodeId]);
}
