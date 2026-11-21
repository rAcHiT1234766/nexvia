import { hasChangesSince, type WorkflowVersion } from '@/domain/versioning/version';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow } from '@/store/workflowMapping';

// Shared so a workflow without versions doesn't get a new empty list, and a re-render, each time.
const NO_VERSIONS: readonly WorkflowVersion[] = [];

export function useVersionHistory() {
  const versions = useWorkflowStore(
    (state) => state.versionsByWorkflowId[state.meta.id] ?? NO_VERSIONS,
  );
  const latest = versions.at(-1);
  // Checked after every edit, but components only re-render when the answer changes.
  const hasUnsavedChanges = useWorkflowStore((state) => hasChangesSince(toWorkflow(state), latest));
  return { versions, latest, hasUnsavedChanges };
}
