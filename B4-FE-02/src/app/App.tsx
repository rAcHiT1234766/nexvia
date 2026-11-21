import { ReactFlowProvider } from '@xyflow/react';

import { Toaster } from '@/components/Toaster';
import { NodePalette } from '@/features/canvas/NodePalette';
import { WorkflowCanvas } from '@/features/canvas/WorkflowCanvas';

export function App() {
  return (
    <ReactFlowProvider>
      <div className="flex h-screen flex-col bg-slate-50 text-slate-900">
        <header className="flex h-12 shrink-0 items-center border-b border-slate-200 bg-white px-4">
          <h1 className="text-sm font-semibold">FlowCanvas</h1>
        </header>
        <div className="flex min-h-0 flex-1">
          <aside className="w-64 shrink-0 space-y-6 overflow-y-auto border-r border-slate-200 bg-white p-3">
            <NodePalette />
          </aside>
          <main className="min-w-0 flex-1">
            <WorkflowCanvas />
          </main>
        </div>
      </div>
      <Toaster />
    </ReactFlowProvider>
  );
}
