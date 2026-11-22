/**
 * @jest-environment jsdom
 */

import { fireEvent, render, screen } from '@testing-library/react';

import { useShortcut, type Shortcut } from './shortcuts';

const redoShortcuts: Shortcut[] = [{ key: 'z', isShifted: true }, { key: 'y' }];

function RedoField({ onRedo }: { onRedo: () => void }) {
  useShortcut(redoShortcuts, onRedo);
  return <input aria-label="Name" />;
}

function renderRedoField() {
  const onRedo = jest.fn();
  render(<RedoField onRedo={onRedo} />);
  return onRedo;
}

it('responds to each of its shortcuts with Ctrl or Cmd', () => {
  const onRedo = renderRedoField();

  fireEvent.keyDown(document.body, { key: 'Z', ctrlKey: true, shiftKey: true });
  fireEvent.keyDown(document.body, { key: 'y', metaKey: true });

  expect(onRedo).toHaveBeenCalledTimes(2);
});

it('ignores the same key with a different Shift or without Ctrl', () => {
  const onRedo = renderRedoField();

  fireEvent.keyDown(document.body, { key: 'z', ctrlKey: true });
  fireEvent.keyDown(document.body, { key: 'y' });

  expect(onRedo).not.toHaveBeenCalled();
});

it('leaves text fields their own shortcuts', () => {
  const onRedo = renderRedoField();

  fireEvent.keyDown(screen.getByRole('textbox', { name: 'Name' }), { key: 'y', ctrlKey: true });

  expect(onRedo).not.toHaveBeenCalled();
});
