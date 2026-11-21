import { Copy, Download } from 'lucide-react';

import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import type { ToSpecResult } from '@/domain/spec/toSpec';
import { downloadJsonFile } from '@/lib/downloadJsonFile';
import { formatJson } from '@/lib/json';
import { showToast } from '@/lib/toast';

import { exportFileName } from './exportFileName';

interface ExportDialogProps {
  result: ToSpecResult;
  onClose: () => void;
}

function ExportPreview({ json, fileName }: { json: string; fileName: string }) {
  const handleDownload = () => {
    downloadJsonFile(fileName, json);
    showToast(`Exported ${fileName}.`);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(json).then(
      () => showToast('Copied the JSON to the clipboard.'),
      () => showToast("Couldn't copy. Select the text in the preview and copy it instead."),
    );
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
