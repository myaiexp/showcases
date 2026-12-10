// giro3d example: Scanned valley
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scanned valley',
  summary: 'A PointCloud draws a lidar-style survey of the valley floor (ground, trees and farm houses) from an in-memory StaticPointCloudSource, coloured by its Color attribute.',
  section: 'Point Clouds',
  tags: ['PointCloud', 'StaticPointCloudSource', 'PointCloudAttribute', 'pointSize'],
  docs: ['repo/src/entities/PointCloud.ts', 'repo/src/sources/StaticPointCloudSource.ts', 'repo/src/sources/PointCloudSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
