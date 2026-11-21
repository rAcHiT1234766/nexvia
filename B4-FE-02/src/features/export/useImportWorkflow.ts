import { fromSpec, type FromSpecResult } from '@/domain/spec/fromSpec';
import { useReplaceWorkflow } from '@/features/canvas/useReplaceWorkflow';
import { formatCount } from '@/lib/formatCount';
import { parseJson } from '@/lib/json';
import { showToast } from '@/lib/toast';

function readSpec(text: string): FromSpecResult {
  const json = parseJson(text);
  return json.ok
    ? fromSpec(json.value)
    : { ok: false, errors: [`It isn't valid JSON: ${json.error}`] };
}

// The first problem is usually enough to see what's wrong; the count shows if there's more.
function describeErrors(fileName: string, [firstError, ...otherErrors]: string[]): string {
  const more =
    otherErrors.length > 0 ? ` (and ${formatCount(otherErrors.length, 'more problem')})` : '';
  return `Couldn't import ${fileName}. ${firstError ?? ''}${more}`;
}

export function useImportWorkflow() {
  const replaceWorkflow = useReplaceWorkflow();

  return async (fileName: string, text: string) => {
    const result = readSpec(text);
    if (!result.ok) {
      showToast(describeErrors(fileName, result.errors));
    } else if (await replaceWorkflow(result.workflow)) {
      showToast(`Imported "${result.workflow.name}".`);
    }
  };
}
