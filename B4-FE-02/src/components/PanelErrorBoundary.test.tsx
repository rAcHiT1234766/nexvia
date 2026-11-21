/**
 * @jest-environment jsdom
 */

import { fireEvent, render, screen } from '@testing-library/react';

import { PanelErrorBoundary } from './PanelErrorBoundary';

let isBroken = true;

function FlakyPanel() {
  if (isBroken) {
    throw new Error('Broken panel');
  }
  return <p>Panel content</p>;
}

beforeEach(() => {
  isBroken = true;
  // React reports caught render errors to the console, which is expected here.
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('PanelErrorBoundary', () => {
  it('keeps a crash inside the panel and lets it try again', () => {
    render(
      <>
        <PanelErrorBoundary>
          <FlakyPanel />
        </PanelErrorBoundary>
        <p>Other panel</p>
      </>,
    );

    expect(screen.getByText('This panel ran into a problem')).toBeInTheDocument();
    expect(screen.getByText('Other panel')).toBeInTheDocument();

    isBroken = false;
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('Panel content')).toBeInTheDocument();
  });
});
