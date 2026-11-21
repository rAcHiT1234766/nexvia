import { useId, useState, type FormEvent } from 'react';

import { buttonClassName } from '@/components/buttonClassName';
import { Dialog } from '@/components/Dialog';
import { TextField } from '@/features/inspector/fields/TextField';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';

interface SaveVersionDialogProps {
  versionNumber: number;
  onClose: () => void;
}

export function SaveVersionDialog({ versionNumber, onClose }: SaveVersionDialogProps) {
  const saveVersion = useWorkflowStore((state) => state.saveVersion);
  const [message, setMessage] = useState('');
  const formId = useId();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const version = saveVersion(message);
    showToast(
      version ? `Saved v${version.number}.` : 'Nothing has changed since the last version.',
    );
    onClose();
  };

  return (
    <Dialog
      title={`Save v${versionNumber}`}
      description="Keeps a copy of the workflow as it is now, so you can compare with it or restore it later."
      size="small"
      closeLabel="Cancel"
      onClose={onClose}
      actions={
        <button type="submit" form={formId} className={buttonClassName('primary')}>
          Save version
        </button>
      }
    >
      <form id={formId} onSubmit={handleSubmit}>
        <TextField
          label="What changed? (optional)"
          value={message}
          onChange={setMessage}
          placeholder="Added manager approval"
        />
      </form>
    </Dialog>
  );
}
