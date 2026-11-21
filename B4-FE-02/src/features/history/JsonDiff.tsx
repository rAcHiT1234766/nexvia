import { clsx } from 'clsx';
import { create } from 'jsondiffpatch';
import { format } from 'jsondiffpatch/formatters/html';
import { useMemo, useState } from 'react';

import { buildSpec } from '@/domain/spec/toSpec';
import type { Workflow } from '@/domain/types';

// Steps are matched by id, so removing one doesn't make every step after it look changed.
const differ = create({
  objectHash: (item, index) =>
    'id' in item && typeof item.id === 'string' ? item.id : `$$index:${index}`,
});

interface JsonDiffProps {
  before: Workflow;
  after: Workflow;
}

// Compares the export specs rather than the editor's data, so the diff shows what an
// orchestrator would see.
export function JsonDiff({ before, after }: JsonDiffProps) {
  const [showsUnchanged, setShowsUnchanged] = useState(false);
  const html = useMemo(() => {
    const beforeSpec = buildSpec(before);
    const delta = differ.diff(beforeSpec, buildSpec(after));
    return delta ? format(delta, beforeSpec) : undefined;
  }, [before, after]);

  if (!html) {
    return <p className="text-sm text-neutral-600">The exported JSON is the same.</p>;
  }
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm text-neutral-700">
        <input
          type="checkbox"
          checked={showsUnchanged}
          onChange={(event) => setShowsUnchanged(event.target.checked)}
        />
        Show unchanged parts
      </label>
      {/* Focusable, so keyboard users can scroll it. */}
      <div
        tabIndex={0}
        className={clsx(
          'max-h-[40vh] overflow-auto rounded-md border border-neutral-200 p-3 text-xs',
          showsUnchanged ? 'jsondiffpatch-unchanged-visible' : 'jsondiffpatch-unchanged-hidden',
        )}
        // jsondiffpatch escapes every key and value it writes, so ids from imported files can't
        // add markup.
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
