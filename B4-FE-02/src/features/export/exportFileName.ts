// "Invoice approval (v2)" -> "invoice-approval-v2.json"
export function exportFileName(workflowName: string): string {
  const slug = workflowName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${slug || 'workflow'}.json`;
}
