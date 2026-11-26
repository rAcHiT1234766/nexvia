import { useVersionHistory } from './useVersionHistory';

// The draft itself is saved in the browser as you edit; this tracks changes since the last
// version.
export function UnsavedChangesIndicator() {
  const { latest, hasUnsavedChanges } = useVersionHistory();
  if (!hasUnsavedChanges) {
    return null;
  }
  return (
    <span className="flex shrink-0 items-center gap-1.5 text-xs text-neutral-600">
      <span aria-hidden className="size-2 rounded-full bg-warning-500" />
      {latest ? `Changes since v${latest.number}` : 'No versions yet'}
    </span>
  );
}
