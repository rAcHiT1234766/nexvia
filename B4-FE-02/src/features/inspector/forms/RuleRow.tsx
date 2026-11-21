import { useRef } from 'react';

import {
  operatorTakesValue,
  type ConditionOperator,
  type ConditionRule,
} from '@/domain/nodes/condition';

import type { ErrorLookup } from '../errorLookup';
import { controlClassName, Field } from '../fields/Field';
import { RemoveButton } from '../fields/ListButtons';
import { SelectField, type Option } from '../fields/SelectField';
import { TextField } from '../fields/TextField';
import { VariableMenu } from '../variables/VariableMenu';

const operatorOptions: readonly Option<ConditionOperator>[] = [
  { value: 'equals', label: 'equals' },
  { value: 'not_equals', label: 'does not equal' },
  { value: 'greater_than', label: 'is greater than' },
  { value: 'greater_or_equal', label: 'is at least' },
  { value: 'less_than', label: 'is less than' },
  { value: 'less_or_equal', label: 'is at most' },
  { value: 'contains', label: 'contains' },
  { value: 'is_empty', label: 'is empty' },
  { value: 'is_not_empty', label: 'is not empty' },
];

interface RuleRowProps {
  rule: ConditionRule;
  position: number;
  isNew: boolean;
  // Looks up errors by the rule's own fields: 'field' or 'value'.
  errorFor: ErrorLookup;
  onChange: (rule: ConditionRule) => void;
  onRemove: () => void;
}

export function RuleRow({ rule, position, isNew, errorFor, onChange, onRemove }: RuleRowProps) {
  const fieldInputRef = useRef<HTMLInputElement>(null);
  const update = (changes: Partial<ConditionRule>) => onChange({ ...rule, ...changes });
  const fieldError = errorFor('field');

  // Rules compare a plain path, so the picked variable replaces the text instead of being
  // inserted in braces.
  const pickField = (path: string) => {
    update({ field: path });
    fieldInputRef.current?.focus();
  };

  return (
    <div
      role="group"
      aria-label={`Rule ${position}`}
      className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-600">Rule {position}</span>
        <RemoveButton label={`Remove rule ${position}`} onClick={onRemove} />
      </div>
      <Field label="Data to check" error={fieldError}>
        {(control) => (
          <div className="flex flex-wrap items-start gap-1">
            <input
              {...control}
              ref={fieldInputRef}
              autoFocus={isNew}
              value={rule.field}
              placeholder="trigger.order.total"
              onChange={(event) => update({ field: event.target.value })}
              className={controlClassName(fieldError, 'flex-1 font-mono text-xs')}
            />
            <VariableMenu fieldLabel="Data to check" onPick={pickField} />
          </div>
        )}
      </Field>
      <div className="grid grid-cols-2 items-start gap-2">
        <SelectField
          label="Operator"
          value={rule.operator}
          options={operatorOptions}
          onChange={(operator) => update({ operator })}
        />
        {operatorTakesValue(rule.operator) && (
          <TextField
            label="Value"
            placeholder="10000"
            value={rule.value}
            error={errorFor('value')}
            onChange={(value) => update({ value })}
          />
        )}
      </div>
    </div>
  );
}
