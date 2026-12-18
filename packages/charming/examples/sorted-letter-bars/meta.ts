// charming example: Letter frequency, re-sorted
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Letter frequency, re-sorted',
  summary:
    'A whole bar chart as one composite shape: barY receives the letters, frequencies and slots as arrays and builds bars, an x axis and a y axis from rects, links and text, scaled with cm.scaleLinear; flow.datum puts a single group in place for each axis, and cm.constant passes the size and margins through. Every few seconds the slots glide between alphabetical and frequency order.',
  section: 'Highlights',
  tags: ['composite shape', 'cm.constant', 'cm.scaleLinear', 'flow.datum', 'cm.rect', 'cm.link', 'cm.text', 'cm.group'],
  docs: ['repo/docs/why-charming.md', 'repo/docs/shape.md', 'repo/docs/scale.md', 'repo/docs/flow.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
