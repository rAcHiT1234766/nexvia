import { leavesOutput, nextStepOptions } from '@/domain/connections';
import { listOutputHandles, nodeDefinitions } from '@/domain/nodes/registry';
import type { NodeKind } from '@/domain/types';
import { useCurrentWorkflow } from '@/store/useCurrentWorkflow';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { SelectField } from './fields/SelectField';

const NO_NEXT_STEP = '';

interface NextStepFieldProps {
  nodeId: string;
  sourceHandle: string;
  label: string;
}

function NextStepField({ nodeId, sourceHandle, label }: NextStepFieldProps) {
  const workflow = useCurrentWorkflow();
  const setNextStep = useWorkflowStore((state) => state.setNextStep);
  const currentEdge = workflow.edges.find((edge) => leavesOutput(edge, nodeId, sourceHandle));
  const options = [
    { value: NO_NEXT_STEP, label: 'None, the run ends here' },
    ...nextStepOptions(workflow, nodeId, sourceHandle).map(({ id, name }) => ({
      value: id,
      label: name,
    })),
  ];

  return (
    <SelectField
      label={label}
      value={currentEdge?.target ?? NO_NEXT_STEP}
      options={options}
      onChange={(target) => setNextStep(nodeId, sourceHandle, target || null)}
    />
  );
}

// Lets keyboard users connect steps, since the handles on the canvas only work with a pointer.
export function NextStepFields({ nodeId, kind }: { nodeId: string; kind: NodeKind }) {
  const { outputLabels } = nodeDefinitions[kind];

  return listOutputHandles(kind).map((sourceHandle) => {
    const branch = outputLabels?.[sourceHandle];
    return (
      <NextStepField
        key={sourceHandle}
        nodeId={nodeId}
        sourceHandle={sourceHandle}
        label={branch ? `Next step (${branch})` : 'Next step'}
      />
    );
  });
}
