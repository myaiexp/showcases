// pts example: Range Chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Range Chart',
  summary:
    'A sliding window of values is wrapped in a Range each frame: mapTo(0, 1) fits the points to the chart and ticks() gives the axis labels, so the scale follows the data.',
  section: 'Num & Shaping',
  tags: ['Range', 'Range.mapTo', 'Range.ticks', 'Range.min', 'Range.max', 'Range.magnitude'],
  docs: ['repo/docs.md', 'repo/src/Num.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
