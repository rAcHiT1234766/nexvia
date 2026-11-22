import { Copy, Download, Link } from 'lucide-react';

import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import type { ToSpecResult } from '@/domain/spec/toSpec';
import { downloadJsonFile } from '@/lib/downloadJsonFile';
import { formatJson } from '@/lib/json';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow } from '@/store/workflowMapping';

import { exportFileName } from './exportFileName';
import { createSharedLink } from './sharedLink';

interface ExportDialogProps {
  result: ToSpecResult;
  onClose: () => void;
}

function copyToClipboard(text: string, messages: { copied: string; failed: string }) {
  navigator.clipboard.writeText(text).then(
    () => showToast(messages.copied),
    () => showToast(messages.failed),
  );
}

function ExportPreview({ json, fileName }: { json: string; fileName: string }) {
  const handleDownload = () => {
    downloadJsonFile(fileName, json);
    showToast(`Exported ${fileName}.`);
  };

  const handleCopy = () =>
    copyToClipboard(json, {
      copied: 'Copied the JSON to the clipboard.',
      failed: "Couldn't copy. Select the text in the preview and copy it instead.",
    });

  const handleCopyLink = async () => {
    const workflow = toWorkflow(useWorkflowStore.getState());
    copyToClipboard(await createSharedLink(workflow, window.location.href), {
      copied: 'Copied a link that opens this workflow, test data included.',
      failed: "Couldn't copy the link. Check that this page may use the clipboard.",
    });
  };

  return (
    <>
      {/* Focusable, so keyboard users can scroll it. */}
      <pre
        tabIndex={0}
        className="max-h-[50vh] overflow-auto rounded-md border border-neutral-200 bg-neutral-50 p-3 font-mono text-xs text-neutral-800"
      >
        {json}
      </pre>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" icon={Download} onClick={handleDownload}>
          Download {fileName}
        </Button>
        <Button icon={Copy} onClick={handleCopy}>
          Copy JSON
        </Button>
        <Button icon={Link} onClick={() => void handleCopyLink()}>
          Copy link
        </Button>
      </div>
    </>
  );
}

function ExportErrors({ errors }: { errors: string[] }) {
  return (
    <div className="space-y-2 text-sm text-neutral-800">
      <p>This workflow doesn&apos;t match the export format yet:</p>
      <ul className="list-disc space-y-1 pl-5">
        {errors.map((error) => (
          <li key={error}>{error}</li>
        ))}
      </ul>
    </div>
  );
}

export function ExportDialog({ result, onClose }: ExportDialogProps) {
  return (
    <Dialog
      title="Export workflow"
      description="A JSON file in the FlowCanvas spec format, ready for an orchestrator to run. Test data such as sample payloads and mock responses isn't included."
      onClose={onClose}
    >
      {result.ok ? (
        <ExportPreview
          json={`${formatJson(result.spec)}\n`}
          fileName={exportFileName(result.spec.name)}
        />
      ) : (
        <ExportErrors errors={result.errors} />
      )}
    </Dialog>
  );
}
