import type { WorkflowVersion } from '@/domain/versioning/version';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export function useRestoreVersion() {
  const rollbackTo = useWorkflowStore((state) => state.rollbackTo);

  return (version: WorkflowVersion, hasUnsavedChanges: boolean) => {
    const message = `Restore v${version.number}? Changes that aren't saved in a version will be lost.`;
    if (hasUnsavedChanges && !window.confirm(message)) {
      return;
    }
    const created = rollbackTo(version.id);
    showToast(
      created
        ? `Restored v${version.number} as v${created.number}.`
        : `Restored v${version.number}.`,
    );
  };
}
