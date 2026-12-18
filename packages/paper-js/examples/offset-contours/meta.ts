// paper-js example: Offset contours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Offset contours',
  summary:
    'A star that wobbles every frame, redrawn as six offset rings: PathItem#offset with positive distances grows it, negative ones shrink it, and the join option shapes the corners.',
  section: 'Highlights',
  tags: ['offset', 'Path.Star', 'smooth', 'onFrame', 'Color'],
  docs: ['repo/CHANGELOG.md', 'repo/content/08-Reference/PathItem/class.txt', 'repo/content/08-Reference/View/class.txt'],
  provenance: 'pure',
  added: '2026-11-28',
});
