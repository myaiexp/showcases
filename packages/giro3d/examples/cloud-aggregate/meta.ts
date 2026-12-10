// giro3d example: Cloud aggregate source
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cloud aggregate source',
  summary: 'Two surveys side by side behind one AggregatePointCloudSource, drawn by a single PointCloud with its overall volume on request.',
  section: 'Point Clouds',
  tags: ['AggregatePointCloudSource', 'PointCloud', 'showVolume'],
  docs: ['repo/src/sources/AggregatePointCloudSource.ts', 'repo/src/entities/PointCloud.ts', 'repo/src/sources/StaticPointCloudSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
