import { ReactFlowProvider } from '@xyflow/react';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PanelErrorBoundary } from '@/components/PanelErrorBoundary';
import { Toaster } from '@/components/Toaster';
import { NodePalette } from '@/features/canvas/NodePalette';
import { SampleList } from '@/features/canvas/SampleList';
import { WorkflowCanvas } from '@/features/canvas/WorkflowCanvas';
import { CanvasComparisonProvider } from '@/features/history/CanvasComparisonProvider';
import { Inspector } from '@/features/inspector/Inspector';
import { TestSuiteProvider } from '@/features/testSuite/TestSuiteProvider';
import { ValidationProvider } from '@/features/validation/ValidationProvider';
import { useLayoutStore } from '@/store/useLayoutStore';

import { BottomPanel } from './BottomPanel';
import { TopBar } from './TopBar';

export function App() {
  const openPanels = useLayoutStore((state) => state.openPanels);

  return (
    <ReactFlowProvider>
      <ValidationProvider>
        <CanvasComparisonProvider>
          <TestSuiteProvider>
            <div className="flex h-screen flex-col bg-neutral-50 text-neutral-900">
              <TopBar />
              <div className="flex min-h-0 flex-1">
                {openPanels.palette && (
                  <aside
                    aria-label="Blocks and samples"
                    className="w-64 shrink-0 space-y-6 overflow-y-auto border-r border-neutral-200 bg-white p-3"
                  >
                    <PanelErrorBoundary>
                      <NodePalette />
                      <SampleList />
                    </PanelErrorBoundary>
                  </aside>
                )}
                <main className="min-w-0 flex-1">
                  <PanelErrorBoundary>
                    <WorkflowCanvas />
                  </PanelErrorBoundary>
                </main>
                {openPanels.inspector && <Inspector />}
              </div>
              <BottomPanel />
            </div>
          </TestSuiteProvider>
        </CanvasComparisonProvider>
      </ValidationProvider>
      <Toaster />
      <ConfirmDialog />
    </ReactFlowProvider>
  );
}
