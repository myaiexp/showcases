// g2 example: Scatter plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scatter plot',
  summary:
    'Penguin flipper length against body mass, coloured by species with a point mark. Axes start where the data does (nice scale domains) and the legend filters species.',
  section: 'Chart Gallery',
  tags: ['point', 'encode.color', 'scale.x.domainMin', 'legendFilter'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/scatter-plot.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
