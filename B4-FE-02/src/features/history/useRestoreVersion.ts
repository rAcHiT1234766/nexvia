import type { WorkflowVersion } from '@/domain/versioning/version';
import { confirmAction } from '@/lib/confirm';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export function useRestoreVersion() {
  const rollbackTo = useWorkflowStore((state) => state.rollbackTo);

  return async (version: WorkflowVersion, hasUnsavedChanges: boolean) => {
    const isConfirmed =
      !hasUnsavedChanges ||
      (await confirmAction({
        title: `Restore v${version.number}?`,
        message: "Changes that aren't saved in a version will be lost.",
        confirmLabel: 'Restore version',
      }));
    if (!isConfirmed) {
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
