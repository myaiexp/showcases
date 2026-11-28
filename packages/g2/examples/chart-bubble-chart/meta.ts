// g2 example: Bubble chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bubble chart',
  summary:
    'Cars plotted by power and fuel economy, with the point size encoding weight on a log-free linear range and colour the cylinder count: a third and fourth dimension on a scatter.',
  section: 'Chart Gallery',
  tags: ['point', 'encode.size', 'scale.size.range', 'encode.color'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/bubble-chart.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
