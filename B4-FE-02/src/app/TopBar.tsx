import { Pencil } from 'lucide-react';

import { ExportButton } from '@/features/export/ExportButton';
import { ImportButton } from '@/features/export/ImportButton';
import { SaveVersionButton } from '@/features/history/SaveVersionButton';
import { SimulateButton } from '@/features/simulation/SimulateButton';
import { ValidationStatus } from '@/features/validation/ValidationStatus';
import { selectIsSimulating } from '@/store/simulationSlice';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export function TopBar() {
  const name = useWorkflowStore((state) => state.meta.name);
  const updateWorkflowMeta = useWorkflowStore((state) => state.updateWorkflowMeta);
  const isSimulating = useWorkflowStore(selectIsSimulating);

  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-neutral-200 bg-white px-4">
      <h1 className="text-sm font-semibold">FlowCanvas</h1>
      <span aria-hidden className="h-5 w-px bg-neutral-200" />
      <label className="group flex items-center gap-1.5 rounded-md border border-transparent px-2 py-1 focus-within:border-accent-500 hover:border-neutral-200">
        <span className="sr-only">Workflow name</span>
        <input
          value={name}
          readOnly={isSimulating}
          onChange={(event) => updateWorkflowMeta({ name: event.target.value })}
          placeholder="Untitled workflow"
          className="w-64 bg-transparent text-sm font-medium outline-none"
        />
        <Pencil className="size-3.5 text-neutral-400 group-hover:text-neutral-600" aria-hidden />
      </label>
      <ValidationStatus />
      <div className="ml-auto flex items-center gap-2">
        <SaveVersionButton />
        <SimulateButton />
        <ImportButton />
        <ExportButton />
      </div>
    </header>
  );
}
