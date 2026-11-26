import { Panel } from '@xyflow/react';
import type { ReactNode } from 'react';

import { Button } from '@/components/Button';

// Explains a highlight on the canvas and turns it off, such as changes since a version.
export function CanvasBanner({ children, onHide }: { children: ReactNode; onHide: () => void }) {
  return (
    <Panel position="top-center">
      <div className="flex items-center gap-3 rounded-full border border-neutral-200 bg-white py-1.5 pr-1.5 pl-4 text-sm text-neutral-700 shadow-sm">
        <span>{children}</span>
        <Button variant="ghost" size="sm" onClick={onHide} className="rounded-full">
          Hide
        </Button>
      </div>
    </Panel>
  );
}
