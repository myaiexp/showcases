// g2 example: Donut chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Donut chart',
  summary:
    'The theta coordinate with innerRadius 0.5 opens the pie into a ring; two labels per slice show the genre name and its percentage of the total.',
  section: 'Chart Gallery',
  tags: ['interval', 'stackY', 'coordinate.theta', 'innerRadius', 'labels'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/donut-chart.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
