import { FolderOpen } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/Button';

import { WorkflowsDialog } from './WorkflowsDialog';

export function WorkflowsButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button icon={FolderOpen} onClick={() => setIsOpen(true)}>
        Workflows
      </Button>
      {isOpen && <WorkflowsDialog onClose={() => setIsOpen(false)} />}
    </>
  );
}
