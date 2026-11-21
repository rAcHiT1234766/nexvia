import { ListX } from 'lucide-react';
import { useState } from 'react';

import { EmptyState } from '@/components/EmptyState';
import { JsonTree } from '@/components/JsonTree';
import { PanelHeader } from '@/components/PanelHeader';
import { Tabs } from '@/components/Tabs';
import type { SimulationStep } from '@/domain/simulation/types';
import { NodeIcon } from '@/features/canvas/NodeIcon';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { formatStepTime, StepStatusIcon } from './stepDisplay';
import { StepOutcome } from './StepOutcome';
import { useNodeDataById } from './useNodeDataById';

const dataTabs = [
  { id: 'input', label: 'Input' },
  { id: 'params', label: 'Parameters' },
  { id: 'output', label: 'Output' },
  { id: 'logs', label: 'Logs' },
] as const;

type DataTab = (typeof dataTabs)[number]['id'];

function DataOrMessage({ value, message }: { value: unknown; message: string }) {
  return value === undefined ? (
    <p className="text-xs text-neutral-500">{message}</p>
  ) : (
    <JsonTree value={value} />
  );
}

function StepData({ step, tab }: { step: SimulationStep; tab: DataTab }) {
  switch (tab) {
    case 'input':
      return <JsonTree value={step.input} />;
    case 'params':
      return <DataOrMessage value={step.resolvedParams} message="This step sends nothing." />;
    case 'output':
      return <DataOrMessage value={step.output} message="This step adds no data to the run." />;
    case 'logs':
      return step.logs.length > 0 ? (
        <ul className="space-y-1 text-xs text-neutral-800">
          {step.logs.map((log, index) => (
            <li key={index}>{log}</li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-neutral-500">Nothing was logged.</p>
      );
  }
}

// Shown in place of the node settings during a simulation, for the step on show.
export function StepInspector() {
  const run = useWorkflowStore((state) => state.run);
  const cursor = useWorkflowStore((state) => state.cursor);
  const nodeDataById = useNodeDataById();
  // Kept while stepping, so the same data can be compared from step to step.
  const [activeTab, setActiveTab] = useState<DataTab>('input');
  const step = run?.steps[cursor];

  if (!run || !step) {
    return <EmptyState icon={ListX} title="The run has no steps to show." />;
  }
  const data = nodeDataById.get(step.nodeId);

  return (
    <>
      <PanelHeader
        icon={data && <NodeIcon kind={data.kind} />}
        title={data?.name ?? step.nodeId}
        description={`Step ${cursor + 1} of ${run.steps.length} · ${formatStepTime(step.startedAtMs)}`}
      />
      <div className="space-y-3 p-4">
        <p className="flex items-center gap-1.5 text-sm font-medium text-neutral-800">
          <StepStatusIcon status={step.status} isLabelVisible />
        </p>
        <StepOutcome step={step} kind={data?.kind} />
      </div>
      <Tabs
        label="Step data"
        tabs={dataTabs}
        activeTab={activeTab}
        onSelect={setActiveTab}
        panelClassName="p-4"
      >
        <StepData step={step} tab={activeTab} />
      </Tabs>
    </>
  );
}
