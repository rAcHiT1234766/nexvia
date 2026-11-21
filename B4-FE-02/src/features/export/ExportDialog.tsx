import { Copy, Download } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import { buttonClassName } from '@/components/buttonClassName';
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
      <pre className="max-h-[60vh] overflow-auto rounded-md border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800">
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
        <p role="status" className="text-sm text-slate-600">
          {copyMessages[copyStatus]}
        </p>
      </div>
    </>
  );
}

function ExportErrors({ errors }: { errors: string[] }) {
  return (
    <div className="space-y-2 text-sm text-slate-800">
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // React's development mode runs effects twice, and a second showModal would throw.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[min(48rem,calc(100vw-2rem))] rounded-lg bg-white p-5 shadow-xl backdrop:bg-slate-900/40"
    >
      <div className="space-y-4">
        <header className="space-y-1">
          <h2 id={titleId} className="text-base font-semibold text-slate-900">
            Export workflow
          </h2>
          <p className="text-sm text-slate-600">
            A JSON file in the FlowCanvas spec format, ready for an orchestrator to run. Test data
            such as sample payloads and mock responses isn&apos;t included.
          </p>
        </header>
        {result.ok ? (
          <ExportPreview
            json={`${formatJson(result.spec)}\n`}
            fileName={exportFileName(result.spec.name)}
          />
        ) : (
          <ExportErrors errors={result.errors} />
        )}
        <footer className="flex justify-end">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className={buttonClassName('secondary')}
          >
            Close
          </button>
        </footer>
      </div>
    </dialog>
  );
}
