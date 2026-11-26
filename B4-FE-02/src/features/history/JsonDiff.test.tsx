/**
 * @jest-environment jsdom
 */

import { render } from '@testing-library/react';

import { invoiceApproval } from '@/samples/invoiceApproval';

import { JsonDiff } from './JsonDiff';

// The diff is set as raw HTML, so a name from an imported file must not become markup.
it('shows markup in a step name as text', () => {
  const markup = '<img src=x onerror=alert(1)>';
  const renamed = {
    ...invoiceApproval,
    nodes: invoiceApproval.nodes.map((node, index) =>
      index === 0 ? { ...node, name: markup } : node,
    ),
  };

  const { container } = render(<JsonDiff before={invoiceApproval} after={renamed} />);

  expect(container.querySelector('img')).toBeNull();
  expect(container.textContent).toContain(markup);
});
