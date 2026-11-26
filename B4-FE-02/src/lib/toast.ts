import { create } from 'zustand';

const TOAST_DURATION_MS = 6000;

interface Toast {
  id: number;
  message: string;
}

interface ToastState {
  toasts: Toast[];
  dismissToast: (id: number) => void;
}

let nextToastId = 1;

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));

export function showToast(message: string) {
  const id = nextToastId++;
  useToastStore.setState((state) => ({ toasts: [...state.toasts, { id, message }] }));
  setTimeout(() => useToastStore.getState().dismissToast(id), TOAST_DURATION_MS);
}
