import { answerConfirmation, useConfirmStore } from '@/lib/confirm';

import { Button } from './Button';
import { Dialog } from './Dialog';

// The one place confirmAction's questions appear, mounted once next to the toasts.
export function ConfirmDialog() {
  const pending = useConfirmStore((state) => state.pending);
  if (!pending) {
    return null;
  }
  return (
    <Dialog
      title={pending.title}
      description={pending.message}
      size="small"
      closeLabel="Cancel"
      onClose={() => answerConfirmation(false)}
      actions={
        <Button variant="danger" onClick={() => answerConfirmation(true)}>
          {pending.confirmLabel}
        </Button>
      }
    />
  );
}
