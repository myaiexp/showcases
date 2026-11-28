// g2 example: Radar chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Radar chart',
  summary:
    'Two phones compared on five scores: a line mark in the polar coordinate with fixed 0-100 domain, a filled area under it, and alternate grid bands from gridAreaFill.',
  section: 'Chart Gallery',
  tags: ['line', 'coordinate.polar', 'scale.x.padding', 'gridAreaFill', 'style.fillOpacity'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/radar-chart.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
