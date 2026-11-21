import type { Workflow } from '@/domain/types';
import { createId } from '@/lib/ids';
import { sampleWorkflows } from '@/samples';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useFitWorkflow } from './useFitWorkflow';

export function SampleList() {
  const loadWorkflow = useWorkflowStore((state) => state.loadWorkflow);
  const fitWorkflow = useFitWorkflow();

  const handleLoad = (sample: Workflow) => {
    const hasNodes = useWorkflowStore.getState().nodes.length > 0;
    const message = `Replace the current workflow with "${sample.name}"? The current canvas will be cleared.`;
    if (hasNodes && !window.confirm(message)) {
      return;
    }
    // A fresh id makes each load its own workflow instead of a copy of an earlier one.
    loadWorkflow({ ...sample, id: createId('wf') });
    fitWorkflow();
  };

  return (
    <section aria-labelledby="samples-heading">
      <h2
        id="samples-heading"
        className="px-1 pb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase"
      >
        Samples
      </h2>
      <ul className="space-y-1.5">
        {sampleWorkflows.map((sample) => (
          <li key={sample.id}>
            <button
              type="button"
              onClick={() => handleLoad(sample)}
              className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-left hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              <span className="block text-sm font-medium text-slate-900">{sample.name}</span>
              <span className="block text-xs text-slate-500">{sample.description}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
