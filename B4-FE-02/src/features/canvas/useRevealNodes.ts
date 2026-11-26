import { useReactFlow } from '@xyflow/react';

import { useWorkflowStore } from '@/store/useWorkflowStore';

import { fitViewOptions } from './useFitWorkflow';

const REVEAL_DURATION_MS = 300;

// Selects the nodes and moves the view so they're all on screen, such as every step of a loop.
export function useRevealNodes() {
  const selectNodes = useWorkflowStore((state) => state.selectNodes);
  const { fitView } = useReactFlow();

  return (nodeIds: string[]) => {
    selectNodes(nodeIds);
    void fitView({
      ...fitViewOptions,
      nodes: nodeIds.map((id) => ({ id })),
      duration: REVEAL_DURATION_MS,
    });
  };
}
