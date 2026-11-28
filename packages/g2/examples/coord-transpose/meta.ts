// g2 example: transpose: bars turned sideways
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "transpose: bars turned sideways",
  summary:
    'Letter frequencies ranked as horizontal bars. The transpose coordinate transform swaps x and y, so a column chart becomes a bar chart without changing the encode.',
  section: "Coordinate",
  tags: ['coordinate', 'transpose', 'sortX', 'labels'],
  docs: [
    'repo/site/docs/manual/core/coordinate/transpose.en.md',
    'repo/site/docs/manual/core/coordinate/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
