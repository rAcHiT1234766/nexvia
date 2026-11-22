import { useMemo, useState, type ReactNode } from 'react';
import { useShallow } from 'zustand/react/shallow';

import type { Workflow, WorkflowNode } from '@/domain/types';
import { diffWorkflows } from '@/domain/versioning/diffWorkflows';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow } from '@/store/workflowMapping';

import { CanvasComparisonContext, type CanvasChange } from './canvasComparisonContext';

const NO_CHANGES: ReadonlyMap<string, CanvasChange> = new Map();
const NO_NODES: readonly WorkflowNode[] = [];

function findChangedNodes(before: Workflow, after: Workflow): Map<string, CanvasChange> {
  const { addedNodes, changedNodes } = diffWorkflows(before, after);
  return new Map([
    ...addedNodes.map((node) => [node.id, 'added'] as const),
    ...changedNodes.map(({ node }) => [node.id, 'changed'] as const),
  ]);
}

// Keeps the canvas highlights in step with the draft while it's edited. The selectors return
// equal maps and lists when nothing relevant changed, so dragging doesn't re-render every node.
export function CanvasComparisonProvider({ children }: { children: ReactNode }) {
  const workflowId = useWorkflowStore((state) => state.meta.id);
  const [versionId, setVersionId] = useState<string | null>(null);
  const [comparedWorkflowId, setComparedWorkflowId] = useState(workflowId);
  // Opening another workflow ends the comparison, so it doesn't come back when this one is
  // opened again. Reset during render, as React suggests, so no frame shows the old comparison.
  if (comparedWorkflowId !== workflowId) {
    setComparedWorkflowId(workflowId);
    setVersionId(null);
  }
  const version = useWorkflowStore((state) =>
    state.versionsByWorkflowId[state.meta.id]?.find((candidate) => candidate.id === versionId),
  );
  const changeById = useWorkflowStore(
    useShallow((state) =>
      version ? findChangedNodes(version.snapshot, toWorkflow(state)) : NO_CHANGES,
    ),
  );
  const removedNodes = useWorkflowStore(
    useShallow((state) => {
      if (!version) {
        return NO_NODES;
      }
      const currentIds = new Set(state.nodes.map((node) => node.id));
      return version.snapshot.nodes.filter((node) => !currentIds.has(node.id));
    }),
  );

  const comparison = useMemo(
    () => ({
      version,
      changeById,
      removedNodes,
      show: setVersionId,
      hide: () => setVersionId(null),
    }),
    [version, changeById, removedNodes],
  );
  return <CanvasComparisonContext value={comparison}>{children}</CanvasComparisonContext>;
}
