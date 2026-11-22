import { useEffect } from 'react';

// Ctrl or Cmd plus a letter key, optionally with Shift.
export interface Shortcut {
  key: string;
  isShifted?: boolean;
}

const isApple = /Mac|iPhone|iPad/.test(navigator.userAgent);

// For tooltips. The shortcut itself accepts Ctrl or Cmd on any system.
export function formatShortcut({ key, isShifted = false }: Shortcut): string {
  const letter = key.toUpperCase();
  return isApple
    ? `${isShifted ? '⇧' : ''}⌘${letter}`
    : `Ctrl+${isShifted ? 'Shift+' : ''}${letter}`;
}

const matchesShortcut = (event: KeyboardEvent, { key, isShifted = false }: Shortcut) =>
  (event.ctrlKey || event.metaKey) &&
  event.shiftKey === isShifted &&
  event.key.toLowerCase() === key;

// Text fields keep their own shortcuts, such as undoing what was typed.
function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

export function useShortcut(shortcuts: readonly Shortcut[], onShortcut: () => void) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        isTypingTarget(event.target) ||
        !shortcuts.some((shortcut) => matchesShortcut(event, shortcut))
      ) {
        return;
      }
      // Stops the browser's own action, such as Ctrl+D opening the bookmark dialog.
      event.preventDefault();
      onShortcut();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts, onShortcut]);
}
