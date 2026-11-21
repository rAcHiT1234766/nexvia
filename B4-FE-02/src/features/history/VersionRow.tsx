import type { WorkflowVersion } from '@/domain/versioning/version';
import { formatDateTime } from '@/lib/formatDateTime';

interface VersionRowProps {
  version: WorkflowVersion;
  isCurrent: boolean;
  canRestore: boolean;
  onCompare: () => void;
  onRestore: () => void;
}

const actionClassName =
  'rounded-sm px-2 py-1 text-xs font-medium text-accent-700 hover:bg-accent-50 focus-visible:outline-2 focus-visible:outline-accent-500';

export function VersionRow({
  version,
  isCurrent,
  canRestore,
  onCompare,
  onRestore,
}: VersionRowProps) {
  const { number, message, createdAt } = version;
  return (
    <li className="flex items-center gap-3 px-4 py-1.5 text-sm">
      <span className="w-10 shrink-0 font-semibold text-neutral-900">v{number}</span>
      <span className="min-w-0 flex-1 truncate text-neutral-700">
        {message ?? <span className="text-neutral-400">No description</span>}
      </span>
      {isCurrent && (
        <span className="rounded-full bg-accent-50 px-2 py-0.5 text-xs font-medium text-accent-700">
          Current
        </span>
      )}
      <time dateTime={createdAt} className="shrink-0 text-xs text-neutral-500">
        {formatDateTime(createdAt)}
      </time>
      <button type="button" onClick={onCompare} className={actionClassName}>
        Compare<span className="sr-only"> v{number}</span>
      </button>
      {canRestore && (
        <button type="button" onClick={onRestore} className={actionClassName}>
          Restore<span className="sr-only"> v{number}</span>
        </button>
      )}
    </li>
  );
}
