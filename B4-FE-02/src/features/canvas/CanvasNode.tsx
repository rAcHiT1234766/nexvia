import { Handle, Position, type NodeProps } from '@xyflow/react';
import { clsx } from 'clsx';
import { CircleAlert } from 'lucide-react';
import { memo } from 'react';

import { nodeDefinitions } from '@/domain/nodes/registry';
import type { Severity, ValidationIssue } from '@/domain/validation/issues';
import { useCanvasComparison } from '@/features/history/canvasComparisonContext';
import { ChangeTag, changeOutlineClassName } from '@/features/history/ChangeTag';
import {
  RunStatusTag,
  runStatusClassName,
  useNodeRunStatus,
} from '@/features/simulation/RunStatusTag';
import { useValidation } from '@/features/validation/validationContext';
import { formatCount } from '@/lib/formatCount';
import type { FlowNode } from '@/store/workflowMapping';

import { NodeIcon } from './NodeIcon';
import { NODE_WIDTH, summarizeNode } from './nodeAppearance';

const handleClassName = 'size-3 border-2 border-white bg-neutral-400';

const severityClassNames = {
  error: { border: 'border-danger-400', badge: 'bg-danger-50 text-danger-700' },
  warning: { border: 'border-warning-400', badge: 'bg-warning-50 text-warning-800' },
} as const satisfies Record<Severity, { border: string; badge: string }>;

function borderClassName(severity: Severity | undefined, isSelected: boolean): string {
  if (severity) {
    return severityClassNames[severity].border;
  }
  return isSelected ? 'border-accent-500' : 'border-neutral-200';
}

// A count with an icon, so the problem doesn't rely on the border colour alone. Hovering shows
// the messages; the Problems panel lists them in full.
function IssueBadge({ issues, severity }: { issues: ValidationIssue[]; severity: Severity }) {
  const count = issues.length;
  return (
    <span
      title={issues.map((issue) => issue.message).join('\n')}
      className={clsx(
        'ml-auto inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-2xs font-semibold',
        severityClassNames[severity].badge,
      )}
    >
      <CircleAlert className="size-3" aria-hidden />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{formatCount(count, 'problem')}</span>
    </span>
  );
}

function CanvasNodeView({ id, data, selected }: NodeProps<FlowNode>) {
  const { label, acceptsInput, outputHandles, outputLabels } = nodeDefinitions[data.kind];
  const summary = summarizeNode(data);
  const issues = useValidation().byNodeId.get(id) ?? [];
  // Each node's issues keep the result's order, so the first is the most severe.
  const severity = issues[0]?.severity;
  const change = useCanvasComparison().changeById.get(id);
  const runStatus = useNodeRunStatus(id);

  return (
    <div
      style={{ width: NODE_WIDTH }}
      className={clsx(
        'relative rounded-lg border bg-white shadow-sm',
        runStatus
          ? runStatusClassName(runStatus)
          : [selected && 'ring-2 ring-accent-200', borderClassName(severity, selected)],
        change && changeOutlineClassName(change),
      )}
    >
      {change && <ChangeTag change={change} />}
      {runStatus && <RunStatusTag status={runStatus} />}
      {acceptsInput && (
        <Handle type="target" position={Position.Left} className={handleClassName} />
      )}

      <div className="flex items-center gap-2 px-3 pt-2.5">
        <NodeIcon kind={data.kind} />
        <div className="min-w-0">
          <p className="text-2xs font-semibold tracking-wide text-neutral-500 uppercase">{label}</p>
          <p className="truncate text-sm font-medium text-neutral-900">{data.name}</p>
        </div>
        {severity && <IssueBadge issues={issues} severity={severity} />}
      </div>
      <p className="truncate px-3 pt-1 pb-2.5 text-xs text-neutral-600" title={summary}>
        {summary}
      </p>

      {outputLabels ? (
        <div className="space-y-1 border-t border-neutral-100 py-1.5">
          {outputHandles.map((handleId) => (
            <div
              key={handleId}
              className="relative pr-4 text-right text-xs font-medium text-neutral-600"
            >
              {outputLabels[handleId]}
              <Handle
                type="source"
                id={handleId}
                position={Position.Right}
                className={handleClassName}
              />
            </div>
          ))}
        </div>
      ) : (
        outputHandles.map((handleId) => (
          <Handle
            key={handleId}
            type="source"
            id={handleId}
            position={Position.Right}
            className={handleClassName}
          />
        ))
      )}
    </div>
  );
}

// React Flow re-renders nodes often while panning and dragging, so skip renders with equal props.
export const CanvasNode = memo(CanvasNodeView);
