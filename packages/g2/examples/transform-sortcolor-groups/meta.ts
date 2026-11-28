// g2 example: sortColor: order the groups inside a bar
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "sortColor: order the groups inside a bar",
  summary:
    'Grouped bars whose colors are ordered by their value rather than by name. sortColor sorts the color groups, reverse flips it, reducer decides how a group is compared.',
  section: "Transform",
  tags: ['sortColor', 'by', 'reverse', 'reducer', 'dodgeX'],
  docs: [
    'repo/site/docs/manual/core/transform/sortColor.en.md',
    'repo/site/docs/manual/core/transform/dodgeX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
