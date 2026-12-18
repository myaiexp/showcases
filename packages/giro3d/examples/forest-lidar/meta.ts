// giro3d example: Forest lidar
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Forest lidar',
  summary: 'A dense lidar-style scan of valley forest: thousands of trees as points, coloured by canopy height, with a switch back to the scanner\'s own colours.',
  section: 'Highlights',
  tags: ['PointCloud', 'StaticPointCloudSource', 'elevationColorMap', 'ColorMap', 'setActiveAttributes'],
  docs: ['repo/src/entities/PointCloud.ts', 'repo/src/sources/StaticPointCloudSource.ts', 'repo/src/core/ColorMap.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
