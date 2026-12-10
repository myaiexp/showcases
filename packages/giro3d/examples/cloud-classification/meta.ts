// giro3d example: Cloud classification
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cloud classification',
  summary: 'Points coloured by their ASPRS class (ground, vegetation, buildings, water), with each class switched on or off in the classification table.',
  section: 'Point Clouds',
  tags: ['PointCloud', 'setActiveAttribute', 'getAttributeClassifications', 'Classification'],
  docs: ['repo/src/entities/PointCloud.ts', 'repo/src/renderer/pointcloudmaterial/Classification.ts', 'repo/src/sources/PointCloudSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
