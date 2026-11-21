import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import type { Workflow } from '@/domain/types';

import { useWorkflowStore, type WorkflowStore } from './useWorkflowStore';
import { toWorkflow } from './workflowMapping';

const selectGraph = ({ meta, nodes, edges }: WorkflowStore) => ({ meta, nodes, edges });

// The workflow on the canvas, rebuilt only when it changes.
export function useCurrentWorkflow(): Workflow {
  const graph = useWorkflowStore(useShallow(selectGraph));
  return useMemo(() => toWorkflow(graph), [graph]);
}
