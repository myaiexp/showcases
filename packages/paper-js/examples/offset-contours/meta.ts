// paper-js example: Offset contours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Offset contours',
  summary:
    'A smoothed star that wobbles every frame, redrawn as seven offset rings: PathItem#offset with positive distances grows it, negative ones shrink it, and the join option shapes the corners.',
  section: 'Showcase',
  tags: ['offset', 'Path.Star', 'smooth', 'onFrame', 'Color'],
  docs: ['repo/CHANGELOG.md', 'repo/content/08-Reference/PathItem/class.txt', 'repo/content/08-Reference/View/class.txt'],
  provenance: 'pure',
  added: '2026-11-28',
});
