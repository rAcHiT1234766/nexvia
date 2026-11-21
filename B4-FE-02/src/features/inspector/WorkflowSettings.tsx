import { useWorkflowStore } from '@/store/useWorkflowStore';

import { TextAreaField } from './fields/TextAreaField';
import { TextField } from './fields/TextField';
import { InspectorHeader } from './InspectorHeader';

export function WorkflowSettings() {
  const meta = useWorkflowStore((state) => state.meta);
  const updateWorkflowMeta = useWorkflowStore((state) => state.updateWorkflowMeta);

  return (
    <>
      <InspectorHeader
        title="Workflow settings"
        description="Select a step on the canvas to edit its settings."
      />
      <div className="space-y-4 p-4">
        <TextField
          label="Name"
          value={meta.name}
          onChange={(name) => updateWorkflowMeta({ name })}
        />
        <TextAreaField
          label="Description"
          hint="What the workflow is for. It's included when you export it."
          value={meta.description ?? ''}
          onChange={(description) => updateWorkflowMeta({ description })}
        />
      </div>
    </>
  );
}
