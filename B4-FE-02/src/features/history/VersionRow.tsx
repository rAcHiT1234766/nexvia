import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import type { WorkflowVersion } from '@/domain/versioning/version';
import { formatDateTime } from '@/lib/formatDateTime';

interface VersionRowProps {
  version: WorkflowVersion;
  isCurrent: boolean;
  canRestore: boolean;
  onCompare: () => void;
  onRestore: () => void;
}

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
      {isCurrent && <Badge tone="accent">Current</Badge>}
      <time dateTime={createdAt} className="shrink-0 text-xs text-neutral-500">
        {formatDateTime(createdAt)}
      </time>
      <Button variant="ghost" size="sm" onClick={onCompare}>
        Compare<span className="sr-only"> v{number}</span>
      </Button>
      {canRestore && (
        <Button variant="ghost" size="sm" onClick={onRestore}>
          Restore<span className="sr-only"> v{number}</span>
        </Button>
      )}
    </li>
  );
}
