import { useId, useState } from 'react';

import type { KeyValuePair } from '@/domain/nodes/action';
import { useFocusAfterRemoval } from '@/lib/useFocusAfterRemoval';

import type { ErrorLookup } from '../errorLookup';

import { controlClassName, FieldError } from './Field';
import { AddButton, RemoveButton } from './ListButtons';
import { TemplateInput } from './TemplateInput';

interface KeyValueListProps {
  label: string;
  // Singular, for buttons and screen reader labels: "Add header", "Name of header 2".
  itemName: string;
  // The config path of the list, such as 'http.headers', used to find its errors.
  field: string;
  rows: readonly KeyValuePair[];
  errorFor: ErrorLookup;
  onChange: (rows: KeyValuePair[]) => void;
}

interface KeyValueRowProps {
  row: KeyValuePair;
  position: number;
  itemName: string;
  keyError: string | undefined;
  keyErrorId: string;
  isNew: boolean;
  onChange: (changes: Partial<KeyValuePair>) => void;
  onRemove: () => void;
}

function KeyValueRow({
  row,
  position,
  itemName,
  keyError,
  keyErrorId,
  isNew,
  onChange,
  onRemove,
}: KeyValueRowProps) {
  return (
    <div className="space-y-1">
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] gap-1.5">
        <input
          aria-label={`Name of ${itemName} ${position}`}
          aria-invalid={keyError ? true : undefined}
          aria-describedby={keyError ? keyErrorId : undefined}
          autoFocus={isNew}
          value={row.key}
          placeholder="Name"
          onChange={(event) => onChange({ key: event.target.value })}
          className={controlClassName(keyError)}
        />
        <TemplateInput
          aria-label={`Value of ${itemName} ${position}`}
          fieldLabel={`the value of ${itemName} ${position}`}
          value={row.value}
          placeholder="Value"
          onChange={(value) => onChange({ value })}
        />
        <RemoveButton label={`Remove ${itemName} ${position}`} onClick={onRemove} />
      </div>
      {keyError && <FieldError id={keyErrorId} message={keyError} />}
    </div>
  );
}

export function KeyValueList({
  label,
  itemName,
  field,
  rows,
  errorFor,
  onChange,
}: KeyValueListProps) {
  const listId = useId();
  // The row added last gets focus, so keyboard users can type straight away.
  const [addedIndex, setAddedIndex] = useState<number | null>(null);
  const listError = errorFor(field);
  const { fallbackRef: addButtonRef, expectRemoval } = useFocusAfterRemoval<HTMLButtonElement>();

  const updateRow = (index: number, changes: Partial<KeyValuePair>) =>
    onChange(rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...changes } : row)));

  const addRow = () => {
    setAddedIndex(rows.length);
    onChange([...rows, { key: '', value: '' }]);
  };

  return (
    <div role="group" aria-labelledby={listId} className="space-y-1.5">
      <p id={listId} className="text-xs font-medium text-neutral-700">
        {label}
      </p>
      {rows.map((row, index) => (
        // Rows have no ids, and their values always come from props, so the index is a safe key.
        <KeyValueRow
          key={index}
          row={row}
          position={index + 1}
          itemName={itemName}
          keyError={errorFor(`${field}.${index}.key`)}
          keyErrorId={`${listId}-${index}-error`}
          isNew={index === addedIndex}
          onChange={(changes) => updateRow(index, changes)}
          onRemove={() => {
            expectRemoval();
            onChange(rows.filter((_row, rowIndex) => rowIndex !== index));
          }}
        />
      ))}
      {listError && <FieldError message={listError} />}
      <AddButton ref={addButtonRef} onClick={addRow}>
        Add {itemName}
      </AddButton>
    </div>
  );
}
