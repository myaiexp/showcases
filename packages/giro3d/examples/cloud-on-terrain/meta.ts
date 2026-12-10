// giro3d example: Cloud on terrain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cloud on terrain',
  summary: 'A PointCloud and a Map share an Instance: the scanned square sits exactly on the terrain it measured.',
  section: 'Point Clouds',
  tags: ['PointCloud', 'Map', 'Instance', 'StaticPointCloudSource'],
  docs: ['repo/src/entities/PointCloud.ts', 'repo/src/entities/Map.ts', 'repo/src/sources/StaticPointCloudSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
