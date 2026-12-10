// giro3d example: Extruded buildings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Extruded buildings',
  summary: 'A FeatureCollection reads flat building footprints from an OpenLayers VectorSource and extrudes each by its height property.',
  section: 'Vector Features',
  tags: ['FeatureCollection', 'extrusionOffset', 'VectorSource', 'FillStyle'],
  docs: ['repo/src/entities/FeatureCollection.ts', 'repo/src/core/FeatureTypes.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
