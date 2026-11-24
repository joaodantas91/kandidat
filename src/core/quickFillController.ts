import { getProfile } from '@/core/storage/storage';
import { fillApplication } from '@/core/ats';

export const quickFillController = {
  async applyActiveProfile(root: ParentNode = document) {
    const profile = await getProfile();
    if (profile) {
      fillApplication(profile, new URL(root.ownerDocument?.defaultView?.location.href ?? ''), root);
    }
  },
};