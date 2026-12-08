// billboard-js example: Plugin: Bubble Compare
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plugin: Bubble Compare',
  summary:
    'The BubbleCompare plugin sizes bubbles between minR and maxR so the biggest and smallest can be compared, and expandScale grows the one under the pointer.',
  section: 'Plugins',
  tags: ['plugins', 'BubbleCompare', 'minR', 'maxR', 'expandScale'],
  docs: [
    'repo/src/Plugin/bubblecompare/index.ts',
    'repo/src/Plugin/bubblecompare/Options.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
