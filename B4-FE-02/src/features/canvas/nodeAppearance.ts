import { GitBranch, Play, Timer, Zap, type LucideIcon } from 'lucide-react';

import type { ActionConfig } from '@/domain/nodes/action';
import type { ConditionConfig, ConditionRule } from '@/domain/nodes/condition';
import { operatorTakesValue, type ConditionOperator } from '@/domain/nodes/conditionOperators';
import type { DelayConfig } from '@/domain/nodes/delay';
import type { TriggerConfig } from '@/domain/nodes/trigger';
import type { ConfigByKind, NodeKind } from '@/domain/types';

export const NODE_WIDTH = 240;

interface NodeAppearance<TConfig> {
  icon: LucideIcon;
  description: string;
  iconClassName: string;
  // The card's top edge, so the kind shows at a glance.
  accentClassName: string;
  minimapColor: string;
  summarize: (config: TConfig) => string;
}

// Tags such as "Completed" or "Changed" sit on the node's top edge, clear of its title.
export const NODE_TAG_CLASS_NAME = 'absolute -top-2.5 right-3';

export const nodeAppearance: { [TKind in NodeKind]: NodeAppearance<ConfigByKind[TKind]> } = {
  trigger: {
    icon: Play,
    description: 'Starts the workflow, by hand, on a schedule or when an event arrives.',
    iconClassName: 'bg-trigger-100 text-trigger-700',
    accentClassName: 'border-t-trigger-500',
    minimapColor: 'var(--color-trigger-500)',
    summarize: summarizeTrigger,
  },
  condition: {
    icon: GitBranch,
    description: 'Checks rules and continues on the Yes or No path.',
    iconClassName: 'bg-condition-100 text-condition-700',
    accentClassName: 'border-t-condition-500',
    minimapColor: 'var(--color-condition-500)',
    summarize: summarizeCondition,
  },
  action: {
    icon: Zap,
    description: 'Calls an API, sends an email or updates a record.',
    iconClassName: 'bg-action-100 text-action-700',
    accentClassName: 'border-t-action-500',
    minimapColor: 'var(--color-action-500)',
    summarize: summarizeAction,
  },
  delay: {
    icon: Timer,
    description: 'Waits for a while, or until a date, before continuing.',
    iconClassName: 'bg-delay-100 text-delay-700',
    accentClassName: 'border-t-delay-500',
    minimapColor: 'var(--color-delay-500)',
    summarize: summarizeDelay,
  },
};

export function summarizeNode<TKind extends NodeKind>(node: {
  kind: TKind;
  config: ConfigByKind[TKind];
}): string {
  return nodeAppearance[node.kind].summarize(node.config);
}

function summarizeTrigger({ triggerType, eventName, cron }: TriggerConfig): string {
  switch (triggerType) {
    case 'manual':
      return 'Started manually';
    case 'webhook':
      return `Webhook ${eventName || '(no name)'}`;
    case 'schedule':
      return `Runs on ${cron || '(no schedule)'}`;
    case 'event':
      return `On ${eventName || '(no event)'}`;
  }
}

const operatorSymbols: Record<ConditionOperator, string> = {
  equals: '=',
  not_equals: '≠',
  greater_than: '>',
  greater_or_equal: '≥',
  less_than: '<',
  less_or_equal: '≤',
  contains: 'contains',
  is_empty: 'is empty',
  is_not_empty: 'is not empty',
};

function describeRule({ field, operator, value }: ConditionRule): string {
  const condition = `${field || '(no field)'} ${operatorSymbols[operator]}`;
  return operatorTakesValue(operator) ? `${condition} ${value || '""'}` : condition;
}

function summarizeCondition({ match, rules }: ConditionConfig): string {
  const [firstRule] = rules;
  if (!firstRule) {
    return 'No rules yet';
  }
  const summary = describeRule(firstRule);
  const otherCount = rules.length - 1;
  return otherCount === 0
    ? summary
    : `${summary} ${match === 'all' ? 'and' : 'or'} ${otherCount} more`;
}

function summarizeAction({ actionType, http, email, record }: ActionConfig): string {
  switch (actionType) {
    case 'http_request':
      return `${http.method} ${http.url || '(no URL)'}`;
    case 'send_email':
      return `Email ${email.to || '(no recipient)'}`;
    case 'update_record':
      return `Update ${record.entity || '(no record type)'}`;
  }
}

function summarizeDelay({ mode, amount, unit, until }: DelayConfig): string {
  if (mode === 'until') {
    const date = new Date(until);
    return Number.isNaN(date.getTime())
      ? 'Wait until (no date)'
      : `Wait until ${date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}`;
  }
  if (amount === null) {
    return 'Wait (no amount)';
  }
  return `Wait ${amount} ${amount === 1 ? unit.replace(/s$/, '') : unit}`;
}
