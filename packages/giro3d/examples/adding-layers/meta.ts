// giro3d example: Adding layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Adding layers',
  summary: 'Map.addLayer returns a promise that resolves once the layer is ready; elevation, aerial and grid layers are added in turn.',
  section: 'Getting Started',
  tags: ['Map.addLayer', 'Map.removeLayer', 'Map.getLayers', 'Map.layerCount'],
  docs: ['pages/giro3d-org/tutorials/getting-started.md', 'repo/src/entities/Map.ts', 'repo/src/core/layer/Layer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
