import type { StateStorage } from 'zustand/middleware';

import { showToast } from './toast';

const WRITE_FAILED_MESSAGE =
  "FlowCanvas couldn't save to this browser's storage, which may be full. Export the workflow to keep a copy.";

/**
 * Storage whose failed writes, such as a full quota, are reported instead of thrown, so the app
 * keeps working. It warns once per run of failures rather than on every change.
 */
export function guardStorageWrites(storage: Storage): StateStorage {
  let hasWarned = false;

  return {
    getItem: (name) => storage.getItem(name),
    removeItem: (name) => storage.removeItem(name),
    setItem: (name, value) => {
      try {
        storage.setItem(name, value);
        hasWarned = false;
      } catch {
        if (!hasWarned) {
          showToast(WRITE_FAILED_MESSAGE);
          hasWarned = true;
        }
      }
    },
  };
}
