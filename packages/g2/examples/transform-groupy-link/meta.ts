// g2 example: groupY: ranges with a median
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "groupY: ranges with a median",
  summary:
    'Penguin body mass per species as a line from lowest to highest with a tick at the median. groupY aggregates the x channel for each y group.',
  section: "Transform",
  tags: ['groupY', 'min', 'max', 'median', 'link'],
  docs: [
    'repo/site/docs/manual/core/transform/groupY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
