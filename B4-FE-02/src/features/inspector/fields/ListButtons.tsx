import { Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-accent-700 hover:bg-accent-50 focus-visible:outline-2 focus-visible:outline-accent-500"
    >
      <Plus className="size-3.5" aria-hidden />
      {children}
    </button>
  );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="rounded-md p-1.5 text-neutral-400 hover:bg-danger-50 hover:text-danger-700 focus-visible:outline-2 focus-visible:outline-accent-500"
    >
      <Trash2 className="size-4" aria-hidden />
    </button>
  );
}
