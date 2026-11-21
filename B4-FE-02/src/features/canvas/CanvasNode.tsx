import { Handle, Position, type NodeProps } from '@xyflow/react';
import { clsx } from 'clsx';
import { CircleAlert } from 'lucide-react';
import { memo, useMemo } from 'react';

import { nodeDefinitions, validateNodeConfig } from '@/domain/nodes/registry';
import type { FlowNode } from '@/store/workflowMapping';

import { NodeIcon } from './NodeIcon';
import { NODE_WIDTH, nodeAppearance, summarizeNode } from './nodeAppearance';

const handleClassName = 'size-3 border-2 border-white bg-slate-400';

function borderClassName(hasIssues: boolean, isSelected: boolean): string {
  if (hasIssues) {
    return 'border-red-400';
  }
  return isSelected ? 'border-sky-500' : 'border-slate-200';
}

// A count with an icon, so the problem doesn't rely on the red border alone.
function IssueBadge({ count }: { count: number }) {
  const description = `${count} ${count === 1 ? 'setting needs' : 'settings need'} attention`;
  return (
    <span
      title={description}
      className="ml-auto inline-flex shrink-0 items-center gap-0.5 rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-700"
    >
      <CircleAlert className="size-3" aria-hidden />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{description}</span>
    </span>
  );
}

function CanvasNodeView({ data, selected }: NodeProps<FlowNode>) {
  const { label, acceptsInput, outputHandles } = nodeDefinitions[data.kind];
  const { outputLabels } = nodeAppearance[data.kind];
  const summary = summarizeNode(data);
  const issueCount = useMemo(() => validateNodeConfig(data).length, [data]);

  return (
    <div
      style={{ width: NODE_WIDTH }}
      className={clsx(
        'rounded-lg border bg-white shadow-sm',
        selected && 'ring-2 ring-sky-200',
        borderClassName(issueCount > 0, selected),
      )}
    >
      {acceptsInput && (
        <Handle type="target" position={Position.Left} className={handleClassName} />
      )}

      <div className="flex items-center gap-2 px-3 pt-2.5">
        <NodeIcon kind={data.kind} />
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
            {label}
          </p>
          <p className="truncate text-sm font-medium text-slate-900">{data.name}</p>
        </div>
        {issueCount > 0 && <IssueBadge count={issueCount} />}
      </div>
      <p className="truncate px-3 pt-1 pb-2.5 text-xs text-slate-600" title={summary}>
        {summary}
      </p>

      {outputLabels ? (
        <div className="space-y-1 border-t border-slate-100 py-1.5">
          {outputHandles.map((handleId) => (
            <div
              key={handleId}
              className="relative pr-4 text-right text-xs font-medium text-slate-600"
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
