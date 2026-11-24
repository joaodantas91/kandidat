import type { AtsAdapter } from './types';
import { detectAts } from './platform';

const DUMMY_URL = 'http://localhost';

export const getSupportedAdapter = (root: ParentNode): AtsAdapter | null => {
  return detectAts(DUMMY_URL, root);
};