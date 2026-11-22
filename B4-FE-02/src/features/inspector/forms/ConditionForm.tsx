import { useState } from 'react';

import {
  createEmptyRule,
  type ConditionConfig,
  type ConditionRule,
} from '@/domain/nodes/condition';
import { useFocusAfterRemoval } from '@/lib/useFocusAfterRemoval';

import { ChoiceField } from '../fields/ChoiceField';
import { FieldError } from '../fields/Field';
import { AddButton } from '../fields/ListButtons';
import type { Option } from '../fields/SelectField';

import { RuleRow } from './RuleRow';
import type { NodeFormProps } from './types';

const matchOptions: readonly Option<ConditionConfig['match']>[] = [
  { value: 'all', label: 'All rules match' },
  { value: 'any', label: 'Any rule matches' },
];

export function ConditionForm({ config, errorFor, onChange }: NodeFormProps<'condition'>) {
  // The rule added last gets focus, so keyboard users can fill it in straight away.
  const [addedRuleId, setAddedRuleId] = useState<string | null>(null);
  const rulesError = errorFor('rules');
  const { fallbackRef: addButtonRef, expectRemoval } = useFocusAfterRemoval<HTMLButtonElement>();

  const updateRules = (rules: ConditionRule[]) => onChange({ ...config, rules });

  const addRule = () => {
    const rule = createEmptyRule();
    setAddedRuleId(rule.id);
    updateRules([...config.rules, rule]);
  };

  return (
    <>
      <ChoiceField
        label="Take the Yes path when"
        value={config.match}
        options={matchOptions}
        onChange={(match) => onChange({ ...config, match })}
      />
      <div className="space-y-2">
        {config.rules.map((rule, index) => (
          <RuleRow
            key={rule.id}
            rule={rule}
            position={index + 1}
            isNew={rule.id === addedRuleId}
            errorFor={(field) => errorFor(`rules.${index}.${field}`)}
            onChange={(changed) =>
              updateRules(
                config.rules.map((existing) => (existing.id === rule.id ? changed : existing)),
              )
            }
            onRemove={() => {
              expectRemoval();
              updateRules(config.rules.filter((existing) => existing.id !== rule.id));
            }}
          />
        ))}
        {rulesError && <FieldError message={rulesError} />}
        <AddButton ref={addButtonRef} onClick={addRule}>
          Add rule
        </AddButton>
      </div>
    </>
  );
}
