import { Save } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { showToast } from '@/lib/toast';

import { SaveVersionDialog } from './SaveVersionDialog';
import { useVersionHistory } from './useVersionHistory';

export function SaveVersionButton() {
  const { latest, hasUnsavedChanges } = useVersionHistory();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const nothingToSave = latest
    ? `No changes since v${latest.number}`
    : 'Add a step before saving a version';

  const handleClick = () => {
    if (hasUnsavedChanges) {
      setIsDialogOpen(true);
    } else {
      showToast(`${nothingToSave}.`);
    }
  };

  // The draft itself is saved in the browser as you edit; this tracks changes since the last
  // version.
  return (
    <>
      {hasUnsavedChanges && (
        <span className="flex items-center gap-1.5 text-xs text-neutral-600">
          <span aria-hidden className="size-2 rounded-full bg-warning-500" />
          {latest ? `Changes since v${latest.number}` : 'No versions yet'}
        </span>
      )}
      <Button
        icon={Save}
        blockedReason={hasUnsavedChanges ? undefined : nothingToSave}
        onClick={handleClick}
      >
        Save version
      </Button>
      {isDialogOpen && (
        <SaveVersionDialog
          versionNumber={(latest?.number ?? 0) + 1}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </>
  );
}
