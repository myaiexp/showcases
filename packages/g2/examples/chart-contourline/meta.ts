// g2 example: Contour map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Contour map',
  summary:
    'A terrain with two peaks sampled on a grid and drawn as a cell mark with a viridis sequential scale; thin strokes and inset make the grid read like elevation bands.',
  section: 'Chart Gallery',
  tags: ['cell', 'scale.color.palette', 'viridis', 'inset', 'labelFormatter'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/contourline.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
