import { useShortcut, type Shortcut } from '@/lib/shortcuts';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export const duplicateShortcut: Shortcut = { key: 'd' };
const duplicateShortcuts = [duplicateShortcut];

export function useDuplicateShortcut() {
  const duplicateSelectedNodes = useWorkflowStore((state) => state.duplicateSelectedNodes);
  useShortcut(duplicateShortcuts, duplicateSelectedNodes);
}
