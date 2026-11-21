import { Handle, Position, type NodeProps } from '@xyflow/react';
import { clsx } from 'clsx';
import { CircleAlert } from 'lucide-react';
import { memo } from 'react';

import { Badge } from '@/components/Badge';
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
import { NODE_WIDTH, nodeAppearance, summarizeNode } from './nodeAppearance';
import { useCanConnectHere } from './useCanConnectHere';

const severityBorders = {
  error: 'border-danger-400',
  warning: 'border-warning-400',
} as const satisfies Record<Severity, string>;

function borderClassName(severity: Severity | undefined, isSelected: boolean): string {
  if (severity) {
    return severityBorders[severity];
  }
  return isSelected ? 'border-accent-500' : 'border-neutral-200';
}

// A count with an icon, so the problem doesn't rely on the border colour alone. Hovering shows
// the messages; the Problems panel lists them in full.
function IssueBadge({ issues, severity }: { issues: ValidationIssue[]; severity: Severity }) {
  const count = issues.length;
  return (
    <Badge
      size="sm"
      tone={severity === 'error' ? 'danger' : 'warning'}
      icon={CircleAlert}
      title={issues.map((issue) => issue.message).join('\n')}
      className="ml-auto"
    >
      <span aria-hidden>{count}</span>
      <span className="sr-only">{formatCount(count, 'problem')}</span>
    </Badge>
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
  const canConnectHere = useCanConnectHere(id);

  return (
    <div
      style={{ width: NODE_WIDTH }}
      className={clsx(
        'relative rounded-lg border border-t-3 bg-white shadow-sm transition-shadow hover:shadow-md',
        nodeAppearance[data.kind].accentClassName,
        runStatus
          ? runStatusClassName(runStatus)
          : [selected && 'ring-3 ring-accent-500/30', borderClassName(severity, selected)],
        change && changeOutlineClassName(change),
      )}
    >
      {change && <ChangeTag change={change} />}
      {runStatus && <RunStatusTag status={runStatus} />}
      {acceptsInput && (
        <Handle
          type="target"
          position={Position.Left}
          data-can-connect={canConnectHere || undefined}
        />
      )}

      <div className="flex items-center gap-2.5 px-3 pt-2.5 pb-2">
        <NodeIcon kind={data.kind} />
        <div className="min-w-0">
          <p className="text-2xs font-semibold tracking-wide text-neutral-500 uppercase">{label}</p>
          <p className="truncate text-sm font-semibold text-neutral-900">{data.name}</p>
        </div>
        {severity && <IssueBadge issues={issues} severity={severity} />}
      </div>
      <p
        className="truncate border-t border-neutral-100 px-3 py-2 text-xs text-neutral-600"
        title={summary}
      >
        {summary}
      </p>

      {outputLabels ? (
        <div className="space-y-1 border-t border-neutral-100 py-1.5">
          {outputHandles.map((handleId) => (
            <div
              key={handleId}
              className="relative pr-4 text-right text-xs font-medium text-neutral-700"
            >
              {outputLabels[handleId]}
              <Handle type="source" id={handleId} position={Position.Right} />
            </div>
          ))}
        </div>
      ) : (
        outputHandles.map((handleId) => (
          <Handle key={handleId} type="source" id={handleId} position={Position.Right} />
        ))
      )}
    </div>
  );
}

// React Flow re-renders nodes often while panning and dragging, so skip renders with equal props.
export const CanvasNode = memo(CanvasNodeView);
