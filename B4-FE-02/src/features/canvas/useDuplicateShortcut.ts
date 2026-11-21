import { useEffect } from 'react';

import { useWorkflowStore } from '@/store/useWorkflowStore';

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

// For tooltips. The shortcut itself accepts Ctrl or Cmd on any system.
export const duplicateShortcutLabel = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘D' : 'Ctrl+D';

export function useDuplicateShortcut() {
  const duplicateSelectedNodes = useWorkflowStore((state) => state.duplicateSelectedNodes);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'd';
      if (!isShortcut || isTypingTarget(event.target)) {
        return;
      }
      // Ctrl+D would otherwise open the browser's bookmark dialog.
      event.preventDefault();
      duplicateSelectedNodes();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [duplicateSelectedNodes]);
}
