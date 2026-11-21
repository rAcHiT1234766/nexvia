import { useRef } from 'react';

import type { ConditionRule } from '@/domain/nodes/condition';
import {
  conditionOperators,
  operatorLabels,
  operatorTakesValue,
  type ConditionOperator,
} from '@/domain/nodes/conditionOperators';

import type { ErrorLookup } from '../errorLookup';
import { controlClassName, Field } from '../fields/Field';
import { RemoveButton } from '../fields/ListButtons';
import { SelectField, type Option } from '../fields/SelectField';
import { TextField } from '../fields/TextField';
import { VariableMenu } from '../variables/VariableMenu';

const operatorOptions: readonly Option<ConditionOperator>[] = conditionOperators.map(
  (operator) => ({ value: operator, label: operatorLabels[operator] }),
);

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
      className="space-y-2 rounded-md border border-neutral-200 bg-neutral-50 p-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-neutral-600">Rule {position}</span>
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
