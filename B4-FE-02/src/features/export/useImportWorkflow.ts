import { fromBpmn } from '@/domain/bpmn/fromBpmn';
import { fromSpec } from '@/domain/spec/fromSpec';
import type { Workflow } from '@/domain/types';
import { joinWithAnd } from '@/domain/validation/naming';
import { useReplaceWorkflow } from '@/features/canvas/useReplaceWorkflow';
import { formatCount } from '@/lib/formatCount';
import { parseJson } from '@/lib/json';
import { showToast } from '@/lib/toast';

import { readBpmnXml } from './readBpmnXml';

// Parts of a BPMN file that FlowCanvas can't run are left out and named.
type ImportResult =
  { ok: true; workflow: Workflow; leftOut?: string[] } | { ok: false; errors: string[] };

function readSpec(text: string): ImportResult {
  const json = parseJson(text);
  return json.ok
    ? fromSpec(json.value)
    : { ok: false, errors: [`It isn't valid JSON: ${json.error}`] };
}

function readBpmn(text: string): ImportResult {
  const xml = readBpmnXml(text);
  return xml.ok ? fromBpmn(xml.document) : { ok: false, errors: [xml.error] };
}

// "parallel gateway "Split" and boundary event", naming a few and counting the rest.
function describeLeftOut(leftOut: readonly string[]): string {
  if (leftOut.length === 0) {
    return '';
  }
  const named = leftOut.slice(0, 3);
  const others = leftOut.length - named.length;
  const list = joinWithAnd(others > 0 ? [...named, `${others} more`] : named);
  return ` FlowCanvas can't run some parts, so they were left out: ${list}.`;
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
    const result = /\.bpmn$/i.test(fileName) ? readBpmn(text) : readSpec(text);
    if (!result.ok) {
      showToast(describeErrors(fileName, result.errors));
    } else if (await replaceWorkflow(result.workflow)) {
      showToast(`Imported "${result.workflow.name}".${describeLeftOut(result.leftOut ?? [])}`);
    }
  };
}
