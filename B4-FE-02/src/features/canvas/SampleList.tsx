import type { Workflow } from '@/domain/types';
import { createId } from '@/lib/ids';
import { sampleWorkflows } from '@/samples';

import { useReplaceWorkflow } from './useReplaceWorkflow';

export function SampleList() {
  const replaceWorkflow = useReplaceWorkflow();

  // A fresh id makes each load its own workflow instead of a copy of an earlier one.
  const handleLoad = (sample: Workflow) => replaceWorkflow({ ...sample, id: createId('wf') });

  return (
    <section aria-labelledby="samples-heading">
      <h2
        id="samples-heading"
        className="px-1 pb-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase"
      >
        Samples
      </h2>
      <ul className="space-y-1.5">
        {sampleWorkflows.map((sample) => (
          <li key={sample.id}>
            <button
              type="button"
              onClick={() => handleLoad(sample)}
              className="w-full rounded-lg border border-neutral-200 bg-white p-2.5 text-left hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-accent-500"
            >
              <span className="block text-sm font-medium text-neutral-900">{sample.name}</span>
              <span className="block text-xs text-neutral-500">{sample.description}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
