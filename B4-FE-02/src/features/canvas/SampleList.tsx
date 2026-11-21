import { sampleWorkflows } from '@/samples';

import { useLoadSample } from './useLoadSample';

export function SampleList() {
  const loadSample = useLoadSample();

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
              onClick={() => void loadSample(sample)}
              className="w-full rounded-lg border border-neutral-200 bg-white p-2.5 text-left hover:border-neutral-300 hover:bg-neutral-50"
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
