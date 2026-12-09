// niivue example: Flood Fill by Intensity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flood Fill by Intensity',
  summary:
    'drawFloodFill grows a drawing outward from a seed voxel through voxels in an intensity range, optionally limited to a distance in millimetres and to the current slice.',
  section: 'Drawing',
  tags: ['drawFloodFill', 'floodFillNeighbors', 'maxDistanceMM', 'drawingBinaryDilationWithSeed'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/drawing/FloodFillTool.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
