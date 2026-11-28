// g2 example: Spiral chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spiral chart',
  summary:
    'Four seeded monthly series wound onto a helix coordinate (startAngle pi to endAngle 5 pi): an interval mark whose bars follow the spiral, so long series fit in a small square.',
  section: 'Chart Gallery',
  tags: ['interval', 'coordinate.helix', 'startAngle', 'endAngle', 'dodgeX'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/spiral.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
