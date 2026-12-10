// giro3d example: Inspector on a point cloud
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inspector on a point cloud',
  summary: 'The Inspector picks the point cloud panel for a PointCloud entity: colouring mode, attributes, point size and volumes, live.',
  section: 'Inspector',
  tags: ['Inspector', 'PointCloudInspector', 'PointCloud'],
  docs: ['repo/src/gui/Inspector.ts', 'repo/src/gui/PointCloudInspector.ts', 'repo/src/gui/EntityPanel.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
