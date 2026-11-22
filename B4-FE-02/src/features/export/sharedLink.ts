import { workflowSchema, type Workflow } from '@/domain/types';
import { parseJson } from '@/lib/json';
import { compressForUrl, decompressFromUrl } from '@/lib/urlCompression';

// The workflow travels in the hash, which browsers never send to a server. The whole workflow
// goes, test data included, so whoever opens the link can simulate it straight away.
const HASH_KEY = 'workflow=';

export async function createSharedLink(workflow: Workflow, pageUrl: string): Promise<string> {
  const url = new URL(pageUrl);
  url.hash = HASH_KEY + (await compressForUrl(JSON.stringify(workflow)));
  return url.href;
}

export const isSharedLinkHash = (hash: string) => hash.startsWith(`#${HASH_KEY}`);

// Null when the link was cut short or doesn't hold a valid workflow.
export async function readSharedWorkflow(hash: string): Promise<Workflow | null> {
  try {
    const json = parseJson(await decompressFromUrl(hash.slice(HASH_KEY.length + 1)));
    const parsed = json.ok ? workflowSchema.safeParse(json.value) : undefined;
    return parsed?.success ? parsed.data : null;
  } catch {
    return null;
  }
}
