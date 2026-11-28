// g2 example: Gauge chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gauge chart',
  summary:
    'A score of 120 out of 400 on the gauge mark, which draws the dial, ticks and pointer from a single data object of target, total and name.',
  section: 'Chart Gallery',
  tags: ['gauge', 'data.value.target', 'data.value.total'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/gauge.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
