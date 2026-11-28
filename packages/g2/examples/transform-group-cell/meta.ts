// g2 example: group: a calendar heatmap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "group: a calendar heatmap",
  summary:
    'Daily Seattle temperatures as a month-by-day grid. group with a color reducer picks the maximum when several rows land in one cell.',
  section: "Transform",
  tags: ['group', 'color', 'max', 'cell'],
  docs: [
    'repo/site/docs/manual/core/transform/group.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
