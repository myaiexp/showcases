// g2 example: Pie chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pie chart',
  summary:
    'Browser market share as a pie: an interval mark with a stackY transform in the theta coordinate, one wedge per browser and the legend on the right.',
  section: 'Chart Gallery',
  tags: ['interval', 'stackY', 'coordinate.theta'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/pie.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
