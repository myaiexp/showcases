// g2 example: Label transforms that untangle crowded labels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Label transforms that untangle crowded labels',
  summary:
    'Yearly mean prices for five stocks with every point labelled. The overlapDodgeY label transform pushes colliding labels apart, overlapHide drops them, and none shows the tangle.',
  section: 'Chart Component',
  tags: ['labels', 'overlapDodgeY', 'overlapHide', 'label transform', 'groupX'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/component/label.en.md',
    'repo/site/docs/manual/core/transform/groupX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
