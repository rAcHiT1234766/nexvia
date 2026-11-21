import { create } from 'zustand';

export interface Confirmation {
  title: string;
  message: string;
  confirmLabel: string;
}

interface PendingConfirmation extends Confirmation {
  resolve: (isConfirmed: boolean) => void;
}

export const useConfirmStore = create<{ pending: PendingConfirmation | null }>()(() => ({
  pending: null,
}));

export function answerConfirmation(isConfirmed: boolean) {
  const { pending } = useConfirmStore.getState();
  useConfirmStore.setState({ pending: null });
  pending?.resolve(isConfirmed);
}

/**
 * Asks in a dialog before something destructive, like `window.confirm`, and resolves with the
 * answer. Only one question is open at a time: asking again cancels an unanswered one.
 */
export function confirmAction(confirmation: Confirmation): Promise<boolean> {
  answerConfirmation(false);
  return new Promise((resolve) => {
    useConfirmStore.setState({ pending: { ...confirmation, resolve } });
  });
}
