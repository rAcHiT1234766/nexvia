import { useId, useState, type FormEvent } from 'react';

import { buttonClassName } from '@/components/buttonClassName';
import { Dialog } from '@/components/Dialog';
import { TextField } from '@/features/inspector/fields/TextField';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';

interface SaveTestCaseDialogProps {
  event: string;
  onClose: () => void;
}

export function SaveTestCaseDialog({ event, onClose }: SaveTestCaseDialogProps) {
  const saveTestCase = useWorkflowStore((state) => state.saveTestCase);
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();
  const formId = useId();

  const handleSubmit = (submitEvent: FormEvent) => {
    submitEvent.preventDefault();
    if (name.trim() === '') {
      setError('Enter a name, such as Large invoice.');
      return;
    }
    saveTestCase(name, event);
    showToast(`Saved the test case ${name.trim()}.`);
    onClose();
  };

  return (
    <Dialog
      title="Save test case"
      description="Keeps the mock event under a name, so you can run it again later. Saving under an existing name updates that test case."
      size="small"
      closeLabel="Cancel"
      onClose={onClose}
      actions={
        <button type="submit" form={formId} className={buttonClassName('primary')}>
          Save test case
        </button>
      }
    >
      <form id={formId} onSubmit={handleSubmit}>
        <TextField
          label="Name"
          value={name}
          error={error}
          onChange={setName}
          placeholder="Large invoice"
        />
      </form>
    </Dialog>
  );
}
