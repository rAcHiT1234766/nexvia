import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { listAvailableVariables, type VariableGroup } from '@/domain/variables';
import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow } from '@/store/workflowMapping';

const selectGraph = ({ meta, nodes, edges }: WorkflowStore) => ({ meta, nodes, edges });

export function useAvailableVariables(nodeId: string): VariableGroup[] {
  const graph = useWorkflowStore(useShallow(selectGraph));
  return useMemo(() => listAvailableVariables(toWorkflow(graph), nodeId), [graph, nodeId]);
}
