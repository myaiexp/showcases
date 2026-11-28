// g2 example: kde width and size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "kde width and size",
  summary:
    'The same density with width controlling how smooth each curve is and size how many points it is sampled at. Wide kernels blur the shape; few points make it angular.',
  section: "Data",
  tags: ['data', 'transform', 'kde', 'width', 'size', 'density'],
  docs: [
    'repo/site/docs/manual/core/data/kde.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
