// g2 example: sortX: ranking with reverse and slice
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "sortX: ranking with reverse and slice",
  summary:
    'States ranked by population. sortX orders the x categories by their y value, reverse puts the largest first and slice keeps only the first few.',
  section: "Transform",
  tags: ['sortX', 'by', 'reverse', 'slice', 'reducer'],
  docs: [
    'repo/site/docs/manual/core/transform/sortX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
