// g2 example: Bar chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bar chart',
  summary:
    'Game genre sales as an interval mark, one bar per category, with the genre mapped to both x and colour. An elementHighlight interaction with background and region shades the hovered column.',
  section: 'Chart Gallery',
  tags: ['interval', 'encode', 'elementHighlight'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/bar.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
