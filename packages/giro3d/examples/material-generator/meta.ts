// giro3d example: Material generator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Material generator',
  summary: 'shadedSurfaceMaterialGenerator replaces the default material with a glossy Phong one, called once per distinct fill style.',
  section: 'Vector Features',
  tags: ['FeatureCollection', 'SurfaceMaterialGenerator', 'shadedSurfaceMaterialGenerator', 'MeshPhongMaterial'],
  docs: ['repo/src/entities/FeatureCollection.ts', 'repo/src/core/FeatureTypes.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
