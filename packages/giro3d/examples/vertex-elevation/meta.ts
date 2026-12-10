// giro3d example: Vertex elevation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vertex elevation',
  summary: 'An elevation callback returns one height per vertex, so a flat 2D bus route rises and dips above the town.',
  section: 'Vector Features',
  tags: ['FeatureCollection', 'elevation', 'FeatureElevationCallback', 'updateStyles'],
  docs: ['repo/src/entities/FeatureCollection.ts', 'repo/src/core/FeatureTypes.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
