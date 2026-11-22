import { compressForUrl } from '@/lib/urlCompression';
import { sampleWorkflows } from '@/samples';
import { invoiceApproval } from '@/samples/invoiceApproval';

import { createSharedLink, isSharedLinkHash, readSharedWorkflow } from './sharedLink';

const PAGE_URL = 'https://flowcanvas.example/editor?view=1#old';

it.each(sampleWorkflows.map((workflow) => [workflow.name, workflow]))(
  'opens exactly the workflow that was shared: %s',
  async (_name, workflow) => {
    const link = new URL(await createSharedLink(workflow, PAGE_URL));

    expect(link.origin + link.pathname + link.search).toBe(
      'https://flowcanvas.example/editor?view=1',
    );
    expect(isSharedLinkHash(link.hash)).toBe(true);
    expect(await readSharedWorkflow(link.hash)).toEqual(workflow);
  },
);

it('keeps links for the samples short enough to paste anywhere', async () => {
  for (const workflow of sampleWorkflows) {
    expect((await createSharedLink(workflow, PAGE_URL)).length).toBeLessThan(4000);
  }
});

it('rejects a link that was cut short', async () => {
  const { hash } = new URL(await createSharedLink(invoiceApproval, PAGE_URL));

  expect(await readSharedWorkflow(hash.slice(0, hash.length / 2))).toBeNull();
});

it("rejects a link that doesn't hold a workflow", async () => {
  const hash = `#workflow=${await compressForUrl('{"name":"Not a workflow"}')}`;

  expect(await readSharedWorkflow(hash)).toBeNull();
});

it('only treats workflow hashes as shared links', () => {
  expect(isSharedLinkHash('#workflow=abc')).toBe(true);
  expect(isSharedLinkHash('#section-2')).toBe(false);
  expect(isSharedLinkHash('')).toBe(false);
});
