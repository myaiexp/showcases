// g2 example: Colour map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour map',
  summary:
    'Monthly sales per product as a cell grid where colour carries the value: a diverging rdBu palette flipped with scale.color.offset, plus a text label inside each cell.',
  section: 'Chart Gallery',
  tags: ['cell', 'scale.color.palette', 'scale.color.offset', 'labels', 'inset'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/color-map.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
