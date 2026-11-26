import { CircleAlert } from 'lucide-react';
import { Component, type ReactNode } from 'react';

import { Button } from './Button';
import { EmptyState } from './EmptyState';

interface PanelErrorBoundaryState {
  hasFailed: boolean;
}

// Error boundaries still need a class. A crash stays inside its panel, so the rest of the app
// keeps working and the workflow can still be saved or exported.
export class PanelErrorBoundary extends Component<
  { children: ReactNode },
  PanelErrorBoundaryState
> {
  state: PanelErrorBoundaryState = { hasFailed: false };

  static getDerivedStateFromError(): PanelErrorBoundaryState {
    return { hasFailed: true };
  }

  render() {
    if (!this.state.hasFailed) {
      return this.props.children;
    }
    return (
      <EmptyState
        icon={CircleAlert}
        tone="danger"
        title="This panel ran into a problem"
        description="Your workflow is still saved in this browser. Try again, or reload the page."
      >
        <Button onClick={() => this.setState({ hasFailed: false })}>Try again</Button>
      </EmptyState>
    );
  }
}
