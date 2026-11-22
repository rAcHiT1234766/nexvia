import { Plus, Trash2 } from 'lucide-react';
import type { ReactNode, Ref } from 'react';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';

interface AddButtonProps {
  children: ReactNode;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
}

export function AddButton({ children, onClick, ref }: AddButtonProps) {
  return (
    <Button ref={ref} variant="ghost" size="sm" icon={Plus} onClick={onClick}>
      {children}
    </Button>
  );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <IconButton label={label} icon={Trash2} tone="danger" onClick={onClick} />;
}
