import { FileUp } from 'lucide-react';
import { useRef, type ChangeEvent } from 'react';

import { buttonClassName } from '@/components/buttonClassName';
import { showToast } from '@/lib/toast';

import { useImportWorkflow } from './useImportWorkflow';

export function ImportButton() {
  const inputRef = useRef<HTMLInputElement>(null);
  const importWorkflow = useImportWorkflow();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Cleared so choosing the same file again still triggers a change.
    event.target.value = '';
    if (file) {
      file.text().then(
        (text) => importWorkflow(file.name, text),
        () => showToast(`Couldn't read ${file.name}.`),
      );
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={buttonClassName('secondary')}
      >
        <FileUp className="size-4" aria-hidden />
        Import
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleChange}
        className="hidden"
      />
    </>
  );
}
