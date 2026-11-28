// cesium example: Slicing a cloud
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slicing a cloud',
  summary:
    'CumulusCloud.slice sweeps from -1, the whole volume, through 0 to 1 cross-sections of the noise ellipsoid, showing how a cloud is built from a single noise volume.',
  section: 'Clouds',
  tags: ['CumulusCloud.slice', 'CloudCollection'],
  docs: [
    'repo/packages/engine/Source/Scene/CloudCollection.js',
    'repo/packages/engine/Source/Scene/CumulusCloud.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
