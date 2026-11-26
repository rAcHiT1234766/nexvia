import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useWorkflowStore } from '@/store/useWorkflowStore';

export interface WorkflowSummary {
  id: string;
  name: string;
  stepCount: number;
  isOpen: boolean;
}

const displayName = (name: string) => name.trim() || 'Untitled workflow';

// The open workflow first, then the others, most recently open first.
export function useWorkflowList(): WorkflowSummary[] {
  const { meta, stepCount, otherWorkflows } = useWorkflowStore(
    useShallow((state) => ({
      meta: state.meta,
      stepCount: state.nodes.length,
      otherWorkflows: state.otherWorkflows,
    })),
  );

  return useMemo(
    () => [
      { id: meta.id, name: displayName(meta.name), stepCount, isOpen: true },
      ...otherWorkflows.map(({ id, name, nodes }) => ({
        id,
        name: displayName(name),
        stepCount: nodes.length,
        isOpen: false,
      })),
    ],
    [meta, stepCount, otherWorkflows],
  );
}
