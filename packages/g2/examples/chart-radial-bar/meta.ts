// g2 example: Radial bar chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Radial bar chart',
  summary:
    'Bars bent into concentric arcs with the radial coordinate and a hollow centre (innerRadius 0.2); the y domain is fixed at 0-1 so every arc reads as a share of the full circle.',
  section: 'Chart Gallery',
  tags: ['interval', 'coordinate.radial', 'innerRadius', 'radiusTopLeft', 'labels'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/radial-bar.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
