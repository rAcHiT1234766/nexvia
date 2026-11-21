import { Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';

export function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <Button variant="ghost" size="sm" icon={Plus} onClick={onClick}>
      {children}
    </Button>
  );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <IconButton label={label} icon={Trash2} tone="danger" onClick={onClick} />;
}
