// g2 example: A bar chart that rolls up into a pie
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A bar chart that rolls up into a pie',
  summary:
    'The ten most frequent letters as bars, then as a pie, and back. Both keyframes key their intervals by letter, so timingKeyframe morphs each bar into its slice.',
  section: 'Composition',
  tags: ['timingKeyframe', 'key', 'theta', 'stackY', 'labels'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/composition/timingKeyframe.en.md',
    'repo/site/docs/manual/core/animate/morphing.en.md',
    'repo/site/docs/manual/core/coordinate/theta.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
