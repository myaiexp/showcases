// textmode-js example: Global filters and finalDraw
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Global filters and finalDraw',
  summary:
    'One filter is queued from draw() on the composited scene and a second from finalDraw(), which runs after it and just before presentation. Two menus choose which filter goes where, so you can see the order matter.',
  section: 'Filters',
  tags: ['filter', 'finalDraw', 'grayscale', 'invert', 'sepia', 'pixelate'],
  docs: ['repo/docs/filters.md', 'repo/docs/layers-and-compositing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
