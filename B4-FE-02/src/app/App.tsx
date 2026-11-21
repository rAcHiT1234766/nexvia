import { ReactFlowProvider } from '@xyflow/react';

import { WorkflowCanvas } from '@/features/canvas/WorkflowCanvas';

export function App() {
  return (
    <ReactFlowProvider>
      <div className="flex h-screen flex-col bg-slate-50 text-slate-900">
        <header className="flex h-12 shrink-0 items-center border-b border-slate-200 bg-white px-4">
          <h1 className="text-sm font-semibold">FlowCanvas</h1>
        </header>
        <main className="min-h-0 flex-1">
          <WorkflowCanvas />
        </main>
      </div>
    </ReactFlowProvider>
  );
}
