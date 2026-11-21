import { GitBranch, Play, Timer, Zap, type LucideIcon } from 'lucide-react';

import type { ActionConfig } from '@/domain/nodes/action';
import {
  operatorTakesValue,
  type ConditionConfig,
  type ConditionOperator,
  type ConditionRule,
} from '@/domain/nodes/condition';
import type { DelayConfig } from '@/domain/nodes/delay';
import type { TriggerConfig } from '@/domain/nodes/trigger';
import type { ConfigByKind, NodeKind } from '@/domain/types';

export const NODE_WIDTH = 240;

interface NodeAppearance<TConfig> {
  icon: LucideIcon;
  description: string;
  iconClassName: string;
  minimapColor: string;
  outputLabels?: Record<string, string>;
  summarize: (config: TConfig) => string;
}

export const nodeAppearance: { [TKind in NodeKind]: NodeAppearance<ConfigByKind[TKind]> } = {
  trigger: {
    icon: Play,
    description: 'Starts the workflow, by hand, on a schedule or when an event arrives.',
    iconClassName: 'bg-emerald-100 text-emerald-700',
    minimapColor: '#10b981',
    summarize: summarizeTrigger,
  },
  condition: {
    icon: GitBranch,
    description: 'Checks rules and continues on the Yes or No path.',
    iconClassName: 'bg-amber-100 text-amber-700',
    minimapColor: '#f59e0b',
    outputLabels: { true: 'Yes', false: 'No' },
    summarize: summarizeCondition,
  },
  action: {
    icon: Zap,
    description: 'Calls an API, sends an email or updates a record.',
    iconClassName: 'bg-blue-100 text-blue-700',
    minimapColor: '#3b82f6',
    summarize: summarizeAction,
  },
  delay: {
    icon: Timer,
    description: 'Waits for a while, or until a date, before continuing.',
    iconClassName: 'bg-violet-100 text-violet-700',
    minimapColor: '#8b5cf6',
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
