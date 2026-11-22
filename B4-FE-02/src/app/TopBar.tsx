import { Pencil, Workflow } from 'lucide-react';

import { ExportButton } from '@/features/export/ExportButton';
import { ImportButton } from '@/features/export/ImportButton';
import { SaveVersionButton } from '@/features/history/SaveVersionButton';
import { UnsavedChangesIndicator } from '@/features/history/UnsavedChangesIndicator';
import { SimulateButton } from '@/features/simulation/SimulateButton';
import { UndoRedoButtons } from '@/features/undo/UndoRedoButtons';
import { ValidationStatus } from '@/features/validation/ValidationStatus';
import { WorkflowsButton } from '@/features/workflows/WorkflowsButton';
import { selectIsSimulating } from '@/store/simulationSlice';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { PanelToggles } from './PanelToggles';

function Divider() {
  return <span aria-hidden className="h-6 w-px shrink-0 bg-neutral-200" />;
}

function WorkflowNameField() {
  const name = useWorkflowStore((state) => state.meta.name);
  const updateWorkflowMeta = useWorkflowStore((state) => state.updateWorkflowMeta);
  const isSimulating = useWorkflowStore(selectIsSimulating);

  return (
    <label className="group flex min-w-0 items-center gap-1.5 rounded-md border border-transparent px-2 py-1 transition-colors focus-within:border-accent-600 focus-within:outline-3 focus-within:outline-accent-600/20 hover:border-neutral-200">
      <span className="sr-only">Workflow name</span>
      <input
        value={name}
        readOnly={isSimulating}
        onChange={(event) => updateWorkflowMeta({ name: event.target.value })}
        placeholder="Untitled workflow"
        className="field-sizing-content max-w-72 min-w-32 bg-transparent text-ellipsis text-sm font-semibold text-neutral-900 outline-none placeholder:text-neutral-500"
      />
      <Pencil
        className="size-3.5 shrink-0 text-neutral-500 group-hover:text-neutral-700"
        aria-hidden
      />
    </label>
  );
}

export function TopBar() {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-neutral-200 bg-white px-3">
      <div className="flex shrink-0 items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-md bg-accent-700 text-white shadow-sm">
          <Workflow className="size-4" aria-hidden />
        </span>
        <h1 className="text-sm font-semibold tracking-tight">FlowCanvas</h1>
      </div>
      <Divider />
      <WorkflowsButton />
      <WorkflowNameField />
      <ValidationStatus />
      <UnsavedChangesIndicator />
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <UndoRedoButtons />
        <Divider />
        <PanelToggles />
        <Divider />
        <div role="group" aria-label="Versions and files" className="flex items-center gap-2">
          <ImportButton />
          <SaveVersionButton />
        </div>
        <Divider />
        <div role="group" aria-label="Run and export" className="flex items-center gap-2">
          <SimulateButton />
          <ExportButton />
        </div>
      </div>
    </header>
  );
}
