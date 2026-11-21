import { ReactFlowProvider } from '@xyflow/react';

import { Toaster } from '@/components/Toaster';
import { NodePalette } from '@/features/canvas/NodePalette';
import { SampleList } from '@/features/canvas/SampleList';
import { WorkflowCanvas } from '@/features/canvas/WorkflowCanvas';
import { Inspector } from '@/features/inspector/Inspector';
import { ProblemsPanel } from '@/features/validation/ProblemsPanel';
import { ValidationProvider } from '@/features/validation/ValidationProvider';

import { TopBar } from './TopBar';

export function App() {
  return (
    <ReactFlowProvider>
      <ValidationProvider>
        <div className="flex h-screen flex-col bg-slate-50 text-slate-900">
          <TopBar />
          <div className="flex min-h-0 flex-1">
            <aside className="w-64 shrink-0 space-y-6 overflow-y-auto border-r border-slate-200 bg-white p-3">
              <NodePalette />
              <SampleList />
            </aside>
            <main className="min-w-0 flex-1">
              <WorkflowCanvas />
            </main>
            <Inspector />
          </div>
          <ProblemsPanel />
        </div>
      </ValidationProvider>
      <Toaster />
    </ReactFlowProvider>
  );
}
