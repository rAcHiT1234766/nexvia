import { nodeDefinitions } from '@/domain/nodes/registry';
import { NodeIcon } from '@/features/canvas/NodeIcon';
import { nodeAppearance } from '@/features/canvas/nodeAppearance';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import type { FlowNodeData } from '@/store/workflowMapping';

import { TextAreaField } from './fields/TextAreaField';
import { TextField } from './fields/TextField';
import { InspectorHeader } from './InspectorHeader';

interface NodeInspectorProps {
  nodeId: string;
  data: FlowNodeData;
}

export function NodeInspector({ nodeId, data }: NodeInspectorProps) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);

  return (
    <>
      <InspectorHeader
        icon={<NodeIcon kind={data.kind} />}
        title={nodeDefinitions[data.kind].label}
        description={nodeAppearance[data.kind].description}
      />
      <div className="space-y-4 p-4">
        <TextField
          label="Name"
          value={data.name}
          onChange={(name) => updateNodeData(nodeId, { ...data, name })}
        />
        <TextAreaField
          label="Description"
          hint="Optional notes for whoever looks after this workflow."
          value={data.description ?? ''}
          onChange={(description) => updateNodeData(nodeId, { ...data, description })}
        />
      </div>
    </>
  );
}
