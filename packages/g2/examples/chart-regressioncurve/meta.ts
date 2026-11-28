// g2 example: Regression line
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Regression line',
  summary:
    'Seeded noisy points with a least-squares line from d3-regression: a custom data transform on a second mark feeds the same points through regressionLinear and draws the result as a line.',
  section: 'Chart Gallery',
  tags: ['point', 'line', 'data.transform.custom', 'regressionLinear', 'd3-regression'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/regressioncurve.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
