import { Handle, Position, type NodeProps } from '@xyflow/react';
import { clsx } from 'clsx';
import { memo } from 'react';

import { nodeDefinitions } from '@/domain/nodes/registry';
import type { FlowNode } from '@/store/workflowMapping';

import { nodeAppearance, summarizeNode } from './nodeAppearance';

export const NODE_WIDTH = 240;

const handleClassName = 'size-3 border-2 border-white bg-slate-400';

function CanvasNodeView({ data, selected }: NodeProps<FlowNode>) {
  const { label, acceptsInput, outputHandles } = nodeDefinitions[data.kind];
  const { icon: Icon, iconClassName, outputLabels } = nodeAppearance[data.kind];
  const summary = summarizeNode(data);

  return (
    <div
      style={{ width: NODE_WIDTH }}
      className={clsx(
        'rounded-lg border bg-white shadow-sm',
        selected ? 'border-sky-500 ring-2 ring-sky-200' : 'border-slate-200',
      )}
    >
      {acceptsInput && (
        <Handle type="target" position={Position.Left} className={handleClassName} />
      )}

      <div className="flex items-center gap-2 px-3 pt-2.5">
        <span
          className={clsx(
            'flex size-7 shrink-0 items-center justify-center rounded-md',
            iconClassName,
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
            {label}
          </p>
          <p className="truncate text-sm font-medium text-slate-900">{data.name}</p>
        </div>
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
