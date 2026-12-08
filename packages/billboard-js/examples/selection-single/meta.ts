// billboard-js example: Single Selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Single Selection',
  summary:
    'data.selection.multiple false allows one selected point at a time; selecting another one unselects the first.',
  section: 'Interaction & Selection',
  tags: ['data.selection.multiple', 'data.selection.enabled'],
  docs: [
    'repo/src/config/Options/data/selection.ts',
    'repo/src/Chart/api/selection.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
