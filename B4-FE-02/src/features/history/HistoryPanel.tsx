import { History } from 'lucide-react';
import { useState } from 'react';

import { EmptyState } from '@/components/EmptyState';
import { MAX_VERSIONS } from '@/domain/versioning/version';

import { CompareDialog } from './CompareDialog';
import { useRestoreVersion } from './useRestoreVersion';
import { useVersionHistory } from './useVersionHistory';
import { VersionRow } from './VersionRow';

export function HistoryPanel() {
  const { versions, latest, hasUnsavedChanges } = useVersionHistory();
  const restoreVersion = useRestoreVersion();
  const [comparedVersionId, setComparedVersionId] = useState<string | null>(null);

  if (!latest) {
    return (
      <EmptyState
        icon={History}
        title="No versions yet"
        description="Use Save version to keep a copy you can compare with or restore later."
      />
    );
  }
  return (
    <>
      <ul className="divide-y divide-neutral-100 py-1">
        {hasUnsavedChanges && (
          <li className="flex items-center gap-2 px-4 py-1.5 text-sm text-neutral-700">
            <span aria-hidden className="size-2 rounded-full bg-warning-500" />
            The current draft has changes that aren&apos;t saved in a version.
          </li>
        )}
        {versions.toReversed().map((version) => (
          <VersionRow
            key={version.id}
            version={version}
            isCurrent={version === latest}
            // Restoring the latest version only makes sense to discard unsaved changes.
            canRestore={version !== latest || hasUnsavedChanges}
            onCompare={() => setComparedVersionId(version.id)}
            onRestore={() => void restoreVersion(version, hasUnsavedChanges)}
          />
        ))}
      </ul>
      <p className="px-4 pb-2 text-xs text-neutral-500">
        The latest {MAX_VERSIONS} versions of each workflow are kept.
      </p>
      {comparedVersionId && (
        <CompareDialog
          versions={versions}
          initialFromId={comparedVersionId}
          onClose={() => setComparedVersionId(null)}
        />
      )}
    </>
  );
}
