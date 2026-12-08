// billboard-js example: Selectable Points Only
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Selectable Points Only',
  summary:
    'data.selection.isselectable gets each point and returns whether it may be selected; here only values above 50 can be, and a click on the others does nothing.',
  section: 'Interaction & Selection',
  tags: ['data.selection.isselectable', 'data.selection.enabled'],
  docs: [
    'repo/src/config/Options/data/selection.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
