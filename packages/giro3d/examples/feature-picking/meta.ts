// giro3d example: Feature picking
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Feature picking',
  summary: 'Hover a building: Instance.pickObjectsAt returns the mesh under the pointer, its OpenLayers feature is highlighted by the style function.',
  section: 'Vector Features',
  tags: ['Instance.pickObjectsAt', 'FeatureCollection', 'MeshUserData', 'updateStyles'],
  docs: ['repo/src/entities/FeatureCollection.ts', 'repo/src/core/Instance.ts', 'repo/src/core/picking/PickResult.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
