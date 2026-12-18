// g2 example: Bars that become a scatter plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bars that become a scatter plot',
  summary:
    'A timingKeyframe that morphs a bar chart of mean weight by gender into a scatter of every person, and back. key on the bars and groupKey on the points tell G2 which bar splits into which points.',
  section: 'Highlights',
  tags: ['timingKeyframe', 'key', 'groupKey', 'groupX', 'direction', 'iterationCount'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/composition/timingKeyframe.en.md',
    'repo/site/docs/manual/core/animate/morphing.en.md',
    'repo/site/docs/manual/core/transform/groupX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
