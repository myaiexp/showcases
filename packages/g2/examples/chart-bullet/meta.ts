// g2 example: Bullet chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bullet chart',
  summary:
    'Sales completion against a target in three layers sharing one transposed band axis: a wide background range, a narrower measure bar with a label, and a point with the line shape as the target marker.',
  section: 'Chart Gallery',
  tags: ['interval', 'point', 'shape.line', 'transpose', 'maxWidth', 'labels'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/bullet.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
