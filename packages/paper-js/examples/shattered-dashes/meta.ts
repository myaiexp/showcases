// paper-js example: Shattered dashes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shattered dashes',
  summary:
    'A smoothed spiral with a dashArray is cut into its dashes by PathItem#dash, a group of open paths that keep the stroke style. Each dash gets its own colour, then they burst outward, spin, and fly back into the spiral.',
  section: 'Highlights',
  tags: ['dash', 'dashArray', 'strokeCap', 'smooth', 'applyMatrix', 'rotation'],
  docs: ['repo/content/08-Reference/PathItem/class.txt', 'repo/content/08-Reference/Style/class.txt', 'repo/content/08-Reference/Item/class.txt', 'repo/CHANGELOG.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
