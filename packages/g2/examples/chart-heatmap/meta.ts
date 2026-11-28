// g2 example: Heatmap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Heatmap',
  summary:
    'Seeded readings clustered around three hot spots, blurred into a smooth intensity surface by the heatmap mark: x and y place the points, the colour channel sets how hot each reads and style.gradient sets the ramp.',
  section: 'Chart Gallery',
  tags: ['heatmap', 'encode.color', 'scale.color.palette'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/heatmap.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
