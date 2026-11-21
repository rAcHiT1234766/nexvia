import { Copy, Download } from 'lucide-react';
import { useState } from 'react';

import { buttonClassName } from '@/components/buttonClassName';
import { Dialog } from '@/components/Dialog';
import type { ToSpecResult } from '@/domain/spec/toSpec';
import { downloadJsonFile } from '@/lib/downloadJsonFile';
import { formatJson } from '@/lib/json';

import { exportFileName } from './exportFileName';

interface ExportDialogProps {
  result: ToSpecResult;
  onClose: () => void;
}

type CopyStatus = 'idle' | 'copied' | 'failed';

const copyMessages: Record<CopyStatus, string> = {
  idle: '',
  copied: 'Copied to the clipboard.',
  failed: "Couldn't copy. Select the text in the preview and copy it instead.",
};

function ExportPreview({ json, fileName }: { json: string; fileName: string }) {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');

  const handleCopy = () => {
    navigator.clipboard.writeText(json).then(
      () => setCopyStatus('copied'),
      () => setCopyStatus('failed'),
    );
  };

  return (
    <>
      <pre className="max-h-[60vh] overflow-auto rounded-md border border-neutral-200 bg-neutral-50 p-3 font-mono text-xs text-neutral-800">
        {json}
      </pre>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => downloadJsonFile(fileName, json)}
          className={buttonClassName('primary')}
        >
          <Download className="size-4" aria-hidden />
          Download {fileName}
        </button>
        <button type="button" onClick={handleCopy} className={buttonClassName('secondary')}>
          <Copy className="size-4" aria-hidden />
          Copy JSON
        </button>
        <p role="status" className="text-sm text-neutral-600">
          {copyMessages[copyStatus]}
        </p>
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
