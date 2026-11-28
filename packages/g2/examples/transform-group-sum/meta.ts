// g2 example: group: totals per category
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "group: totals per category",
  summary:
    'Several sales rows per year collapsed to one bar each. group with channels set to x sums the y values of every group.',
  section: "Transform",
  tags: ['group', 'channels', 'sum', 'interval'],
  docs: [
    'repo/site/docs/manual/core/transform/group.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
