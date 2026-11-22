import { FileUp } from 'lucide-react';
import { useRef, type ChangeEvent } from 'react';

import { Button } from '@/components/Button';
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
      <Button icon={FileUp} onClick={() => inputRef.current?.click()}>
        Import
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json,.bpmn"
        onChange={handleChange}
        className="hidden"
      />
    </>
  );
}
