import type { StateCreator } from 'zustand';

import { hasChangesSince, MAX_VERSIONS, type WorkflowVersion } from '@/domain/versioning/version';
import { createId } from '@/lib/ids';

import type { WorkflowStore } from './useWorkflowStore';
import { toWorkflow } from './workflowMapping';

export interface VersionsSlice {
  // Oldest first. Kept by workflow id, so importing a workflow again brings its history back.
  versionsByWorkflowId: Record<string, WorkflowVersion[]>;
  // Both return the version they created, or null when nothing changed since the latest one.
  saveVersion: (message?: string) => WorkflowVersion | null;
  rollbackTo: (versionId: string) => WorkflowVersion | null;
}

export const createVersionsSlice: StateCreator<
  WorkflowStore,
  [['zustand/persist', unknown]],
  [],
  VersionsSlice
> = (set, get) => ({
  versionsByWorkflowId: {},

  saveVersion: (message) => {
    const workflow = toWorkflow(get());
    const versions = get().versionsByWorkflowId[workflow.id] ?? [];
    const latest = versions.at(-1);
    if (!hasChangesSince(workflow, latest)) {
      return null;
    }
    const version: WorkflowVersion = {
      id: createId('v'),
      number: (latest?.number ?? 0) + 1,
      message: message?.trim() || undefined,
      createdAt: new Date().toISOString(),
      snapshot: workflow,
    };
    set((state) => ({
      versionsByWorkflowId: {
        ...state.versionsByWorkflowId,
        [workflow.id]: [...versions, version].slice(-MAX_VERSIONS),
      },
    }));
    return version;
  },

  // Restoring is recorded as a new version, so the versions after the restored one stay in the
  // history.
  rollbackTo: (versionId) => {
    const { meta, versionsByWorkflowId, loadWorkflow, saveVersion } = get();
    const version = versionsByWorkflowId[meta.id]?.find((candidate) => candidate.id === versionId);
    if (!version) {
      return null;
    }
    loadWorkflow(version.snapshot);
    return saveVersion(`Rolled back to v${version.number}`);
  },
});
