import { Braces } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { useInspectedNodeId } from './inspectedNode';
import { useAvailableVariables } from './useAvailableVariables';

interface VariableListProps {
  id: string;
  onPick: (path: string) => void;
  onClose: () => void;
}

function VariableList({ id, onPick, onClose }: VariableListProps) {
  const groups = useAvailableVariables(useInspectedNodeId());
  const listRef = useRef<HTMLDivElement>(null);

  // Focus the first variable so keyboard users can pick one straight away.
  useEffect(() => {
    listRef.current?.querySelector('button')?.focus();
  }, []);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
    }
  };

  return (
    <div
      id={id}
      ref={listRef}
      role="group"
      aria-label="Available variables"
      onKeyDown={handleKeyDown}
      className="max-h-60 basis-full overflow-y-auto rounded-md border border-neutral-200 bg-white p-1 shadow-sm"
    >
      {groups.length === 0 && (
        <p className="p-2 text-xs text-neutral-500">
          No data is available here yet. Add a sample payload to the trigger, or connect this step
          after the steps whose results it needs.
        </p>
      )}
      {groups.map((group) => (
        <div key={group.nodeId} role="group" aria-label={group.nodeName}>
          <p className="truncate px-2 pt-1.5 pb-0.5 text-2xs font-semibold tracking-wide text-neutral-500 uppercase">
            {group.nodeName}
          </p>
          {group.variables.map((variable) => (
            <button
              key={variable.path}
              type="button"
              title={`{{${variable.path}}}`}
              onClick={() => onPick(variable.path)}
              className="block w-full truncate rounded-sm px-2 py-1 text-left font-mono text-xs text-neutral-800 hover:bg-accent-50 focus-visible:bg-accent-100 focus-visible:outline-none"
            >
              {variable.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

interface VariableMenuProps {
  // Names the field in the button's accessible label: "Insert a variable into URL".
  fieldLabel: string;
  onPick: (path: string) => void;
}

/**
 * A button that opens the list of variables available at the inspected node. Place it in a
 * wrapping flex row: the list takes a full row of its own below the field.
 */
export function VariableMenu({ fieldLabel, onPick }: VariableMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const close = () => {
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  const pick = (path: string) => {
    setIsOpen(false);
    onPick(path);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-label={`Insert a variable into ${fieldLabel}`}
        title="Insert a variable"
        onClick={() => setIsOpen(!isOpen)}
        className="shrink-0 rounded-md border border-neutral-300 bg-white p-1.5 text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700 focus-visible:outline-2 focus-visible:outline-accent-500 aria-expanded:bg-accent-50 aria-expanded:text-accent-700"
      >
        <Braces className="size-4" aria-hidden />
      </button>
      {isOpen && <VariableList id={listId} onPick={pick} onClose={close} />}
    </>
  );
}
