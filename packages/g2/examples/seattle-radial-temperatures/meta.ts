// g2 example: A year of Seattle temperatures in a circle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A year of Seattle temperatures in a circle',
  summary:
    'Each day of a Seattle year as a bar from its low to its high temperature, wrapped round a circle by the polar coordinate and coloured by the high. The full view picks the year.',
  section: 'Highlights',
  tags: ['interval', 'polar', 'innerRadius', 'y1', 'rdYlBu', 'scaleInY'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/coordinate/polar.en.md',
    'repo/site/docs/manual/core/mark/interval.en.md',
    'repo/site/docs/manual/core/color.en.md',
    'repo/site/docs/manual/core/animate/scaleInY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
