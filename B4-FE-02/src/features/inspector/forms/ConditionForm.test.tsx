/**
 * @jest-environment jsdom
 */

import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';

import { conditionDefinition, type ConditionConfig } from '@/domain/nodes/condition';

import { createErrorLookup } from '../errorLookup';

import { ConditionForm } from './ConditionForm';

// Holds the config the way the store would, so the form re-renders with its own changes.
function ConditionFormHarness({ initialConfig }: { initialConfig: ConditionConfig }) {
  const [config, setConfig] = useState(initialConfig);
  const errorFor = createErrorLookup(conditionDefinition.validateConfig(config));
  return <ConditionForm config={config} errorFor={errorFor} onChange={setConfig} />;
}

const renderForm = () =>
  render(<ConditionFormHarness initialConfig={conditionDefinition.createDefaultConfig()} />);
const ruleGroups = () => screen.queryAllByRole('group', { name: /^Rule \d+$/ });
const rule = (position: number) => screen.getByRole('group', { name: `Rule ${position}` });

describe('ConditionForm', () => {
  it('adds a rule and moves focus to it', () => {
    renderForm();

    fireEvent.click(screen.getByRole('button', { name: 'Add rule' }));

    expect(ruleGroups()).toHaveLength(2);
    expect(within(rule(2)).getByLabelText('Data to check')).toHaveFocus();
  });

  it('removes the chosen rule, keeps the others as they were and focuses Add rule', () => {
    renderForm();
    fireEvent.click(screen.getByRole('button', { name: 'Add rule' }));
    fireEvent.change(within(rule(2)).getByLabelText('Data to check'), {
      target: { value: 'trigger.order.total' },
    });

    const removeButton = screen.getByRole('button', { name: 'Remove rule 1' });
    removeButton.focus();
    fireEvent.click(removeButton);

    expect(ruleGroups()).toHaveLength(1);
    expect(within(rule(1)).getByLabelText('Data to check')).toHaveValue('trigger.order.total');
    expect(screen.getByRole('button', { name: 'Add rule' })).toHaveFocus();
  });

  it('asks for a rule once the last one is removed', () => {
    renderForm();

    fireEvent.click(screen.getByRole('button', { name: 'Remove rule 1' }));

    expect(ruleGroups()).toHaveLength(0);
    expect(screen.getByText('Add at least one rule.')).toBeInTheDocument();
  });

  it('hides the value for operators that only check for emptiness', () => {
    renderForm();

    fireEvent.change(within(rule(1)).getByLabelText('Operator'), {
      target: { value: 'is_empty' },
    });

    expect(within(rule(1)).queryByLabelText('Value')).not.toBeInTheDocument();
  });

  it('shows the problem next to the value it belongs to', () => {
    renderForm();
    fireEvent.change(within(rule(1)).getByLabelText('Operator'), {
      target: { value: 'greater_than' },
    });

    fireEvent.change(within(rule(1)).getByLabelText('Value'), { target: { value: 'lots' } });

    expect(within(rule(1)).getByLabelText('Value')).toHaveAccessibleDescription(
      'Enter a number, such as 10000.',
    );
  });
});
