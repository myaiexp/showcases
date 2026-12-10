// navcat example: Rasterize filled volumes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rasterize filled volumes',
  summary:
    'Besides triangles, a heightfield takes solid shapes: rasterizeBox, rasterizeSphere, rasterizeCapsule, rasterizeCylinder and rasterizeConvex stamp a volume into the columns it fills, here as red unwalkable spans over a green floor.',
  section: 'Generation Pipeline',
  tags: ['rasterizeBox', 'rasterizeSphere', 'rasterizeCapsule', 'rasterizeCylinder', 'rasterizeConvex', 'createHeightfieldHelper'],
  docs: ['repo/src/generate/heightfield.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
