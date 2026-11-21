import { StepInspector } from '@/features/simulation/StepInspector';
import { selectIsSimulating } from '@/store/simulationSlice';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { NodeInspector } from './NodeInspector';
import { useSelectedNode } from './useSelectedNode';
import { WorkflowSettings } from './WorkflowSettings';

function InspectorContent() {
  const { selectedCount, nodeId, data } = useSelectedNode();

  if (nodeId && data) {
    // A key per node resets local form state, such as an open variable list, between nodes.
    return <NodeInspector key={nodeId} nodeId={nodeId} data={data} />;
  }
  if (selectedCount > 1) {
    return (
      <p className="p-4 text-sm text-neutral-600">
        {selectedCount} steps are selected. Select a single step to edit its settings.
      </p>
    );
  }
  return <WorkflowSettings />;
}

export function Inspector() {
  // Settings can't change during a simulation, so the step on show takes their place.
  const isSimulating = useWorkflowStore(selectIsSimulating);

  return (
    <aside
      aria-label="Inspector"
      className="w-88 shrink-0 overflow-y-auto border-l border-neutral-200 bg-white"
    >
      {isSimulating ? <StepInspector /> : <InspectorContent />}
    </aside>
  );
}
