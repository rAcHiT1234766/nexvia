import { Redo2, Undo2 } from 'lucide-react';

import { IconButton } from '@/components/IconButton';
import { formatShortcut, useShortcut, type Shortcut } from '@/lib/shortcuts';
import { selectIsSimulating } from '@/store/simulationSlice';
import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';

const undoShortcut: Shortcut = { key: 'z' };
const redoShortcut: Shortcut = { key: 'z', isShifted: true };
const undoShortcuts = [undoShortcut];
const redoShortcuts = [redoShortcut, { key: 'y' }];

const selectCanUndo = (state: WorkflowStore) => state.past.length > 0 && !selectIsSimulating(state);
const selectCanRedo = (state: WorkflowStore) =>
  state.future.length > 0 && !selectIsSimulating(state);

export function UndoRedoButtons() {
  const undo = useWorkflowStore((state) => state.undo);
  const redo = useWorkflowStore((state) => state.redo);
  const canUndo = useWorkflowStore(selectCanUndo);
  const canRedo = useWorkflowStore(selectCanRedo);
  useShortcut(undoShortcuts, undo);
  useShortcut(redoShortcuts, redo);

  return (
    <div role="group" aria-label="Undo and redo" className="flex items-center gap-1">
      <IconButton
        label="Undo"
        shortcut={formatShortcut(undoShortcut)}
        icon={Undo2}
        disabled={!canUndo}
        onClick={undo}
      />
      <IconButton
        label="Redo"
        shortcut={formatShortcut(redoShortcut)}
        icon={Redo2}
        disabled={!canRedo}
        onClick={redo}
      />
    </div>
  );
}
