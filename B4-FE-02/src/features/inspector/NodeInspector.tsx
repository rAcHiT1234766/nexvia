import { useMemo, type ComponentType } from 'react';

import { PanelHeader } from '@/components/PanelHeader';
import { nodeDefinitions, validateNodeConfig } from '@/domain/nodes/registry';
import type { NodeKind } from '@/domain/types';
import { NodeIcon } from '@/features/canvas/NodeIcon';
import { nodeAppearance } from '@/features/canvas/nodeAppearance';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import type { FlowNodeData, FlowNodeDataByKind } from '@/store/workflowMapping';

import { createErrorLookup, type ErrorLookup } from './errorLookup';
import { FormSection } from './fields/FormSection';
import { TextAreaField } from './fields/TextAreaField';
import { TextField } from './fields/TextField';
import { nodeForms } from './forms';
import type { NodeFormProps } from './forms/types';
import { NextStepFields } from './NextStepFields';
import { NodeActions } from './NodeActions';
import { InspectedNodeContext } from './variables/inspectedNode';

interface NodeSettingsFormProps<TKind extends NodeKind> {
  nodeId: string;
  data: FlowNodeDataByKind[TKind];
  errorFor: ErrorLookup;
}

// Generic over the kind, so TypeScript can check that each form gets and returns its own config.
function NodeSettingsForm<TKind extends NodeKind>({
  nodeId,
  data,
  errorFor,
}: NodeSettingsFormProps<TKind>) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);
  const Form: ComponentType<NodeFormProps<TKind>> = nodeForms[data.kind];

  return (
    <Form
      config={data.config}
      errorFor={errorFor}
      onChange={(config) => updateNodeData<TKind>(nodeId, { ...data, config })}
    />
  );
}

interface NodeInspectorProps {
  nodeId: string;
  data: FlowNodeData;
}

export function NodeInspector({ nodeId, data }: NodeInspectorProps) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);
  const errorFor = useMemo(() => createErrorLookup(validateNodeConfig(data)), [data]);

  return (
    <InspectedNodeContext value={nodeId}>
      <PanelHeader
        icon={<NodeIcon kind={data.kind} />}
        title={nodeDefinitions[data.kind].label}
        description={nodeAppearance[data.kind].description}
        actions={<NodeActions nodeId={nodeId} />}
      />
      <div className="space-y-4 p-4">
        <TextField
          label="Name"
          value={data.name}
          onChange={(name) => updateNodeData(nodeId, { ...data, name })}
        />
        <FormSection title="Settings">
          <NodeSettingsForm nodeId={nodeId} data={data} errorFor={errorFor} />
        </FormSection>
        <FormSection title="Connections" description="The same as drawing an edge on the canvas.">
          <NextStepFields nodeId={nodeId} kind={data.kind} />
        </FormSection>
        <FormSection title="Notes">
          <TextAreaField
            label="Description"
            hint="Optional notes for whoever looks after this workflow."
            value={data.description ?? ''}
            onChange={(description) => updateNodeData(nodeId, { ...data, description })}
          />
        </FormSection>
      </div>
    </InspectedNodeContext>
  );
}
