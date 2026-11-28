// g2 example: Stacked bar chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stacked bar chart',
  summary:
    'US population by age band for the eight largest states, stacked with a stackY transform and ordered by total through a sortX transform.',
  section: 'Chart Gallery',
  tags: ['interval', 'stackY', 'sortX', 'encode.color'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/stacked-bar.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
