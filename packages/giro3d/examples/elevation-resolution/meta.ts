// giro3d example: Elevation resolution
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Elevation resolution',
  summary: 'resolutionFactor on an ElevationLayer trades terrain detail for speed, from 1/32 of the tile pixel size up to full.',
  section: 'Elevation and Terrain',
  tags: ['resolutionFactor', 'ElevationLayer'],
  docs: ['repo/src/core/layer/Layer.ts', 'repo/src/core/layer/ElevationLayer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
