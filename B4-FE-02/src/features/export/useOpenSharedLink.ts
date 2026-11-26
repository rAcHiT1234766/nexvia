import { useEffect } from 'react';

import { useAddWorkflow } from '@/features/workflows/useAddWorkflow';
import { showToast } from '@/lib/toast';

import { isSharedLinkHash, readSharedWorkflow } from './sharedLink';

// Opens a workflow shared by link, on page load or when a link is pasted into an open tab, which
// only changes the hash.
export function useOpenSharedLink() {
  const addWorkflow = useAddWorkflow();

  useEffect(() => {
    const openSharedWorkflow = async () => {
      const { hash, pathname, search } = window.location;
      if (!isSharedLinkHash(hash)) {
        return;
      }
      // Cleared at once, so a reload or React running effects twice doesn't open it again.
      window.history.replaceState(null, '', pathname + search);
      const workflow = await readSharedWorkflow(hash);
      if (!workflow) {
        showToast("Couldn't open the shared link. It may have been cut short when it was copied.");
      } else if (await addWorkflow(workflow)) {
        showToast(`Opened the shared workflow "${workflow.name}".`);
      }
    };

    const handleHashChange = () => void openSharedWorkflow();
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [addWorkflow]);
}
