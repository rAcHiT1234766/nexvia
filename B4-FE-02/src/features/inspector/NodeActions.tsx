import { useReactFlow } from '@xyflow/react';
import { Copy, Trash2 } from 'lucide-react';

import { IconButton } from '@/components/IconButton';
import { duplicateShortcut } from '@/features/canvas/useDuplicateShortcut';
import { formatShortcut } from '@/lib/shortcuts';
import { useWorkflowStore } from '@/store/useWorkflowStore';

// Buttons for what the canvas shortcuts do, so they can be found without knowing the keys.
export function NodeActions({ nodeId }: { nodeId: string }) {
  const duplicateSelectedNodes = useWorkflowStore((state) => state.duplicateSelectedNodes);
  const { deleteElements } = useReactFlow();

  return (
    <>
      <IconButton
        label="Duplicate step"
        shortcut={formatShortcut(duplicateShortcut)}
        icon={Copy}
        onClick={duplicateSelectedNodes}
      />
      <IconButton
        label="Delete step"
        shortcut="Delete"
        icon={Trash2}
        tone="danger"
        // Through React Flow, like the Delete key, so the step's connections go with it. The
        // button goes too, so focus moves to the inspector first instead of being lost.
        onClick={(event) => {
          event.currentTarget.closest('aside')?.focus();
          void deleteElements({ nodes: [{ id: nodeId }] });
        }}
      />
    </>
  );
}
