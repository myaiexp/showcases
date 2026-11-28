// g2 example: selectY: mark the warmest month
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "selectY: mark the warmest month",
  summary:
    'Monthly temperatures for two cities with a point and a note on each one\'s maximum. selectY with selector max keeps the row with the highest y per series.',
  section: "Transform",
  tags: ['selectY', 'selector', 'max', 'text', 'point'],
  docs: [
    'repo/site/docs/manual/core/transform/selectY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
