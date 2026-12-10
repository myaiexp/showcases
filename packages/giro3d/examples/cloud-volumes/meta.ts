// giro3d example: Cloud volumes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cloud volumes',
  summary: 'Toggles for the boxes a PointCloud keeps: its whole volume, each node\'s volume and the tight data volumes.',
  section: 'Point Clouds',
  tags: ['PointCloud', 'showVolume', 'showNodeVolumes', 'showNodeDataVolumes', 'showPoints'],
  docs: ['repo/src/entities/PointCloud.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
