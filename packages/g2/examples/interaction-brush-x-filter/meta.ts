// g2 example: Brush a time range to zoom into it
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brush a time range to zoom into it',
  summary:
    'An Apple share price area and line in one view. Brushing along x zooms the view to the brushed dates; Reset renders the full range again.',
  section: 'Interaction',
  tags: ['brushXFilter', 'brush:filter', 'view', 'linear-gradient'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/brushXFilter.en.md',
    'repo/site/docs/manual/core/view.en.md',
    'repo/site/docs/manual/core/style.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
