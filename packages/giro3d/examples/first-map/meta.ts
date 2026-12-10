// giro3d example: Your first map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Your first map',
  summary: 'The smallest Giro3D scene: an Instance in EPSG:3857, an Extent, a Map with no layers and a camera.',
  section: 'Getting Started',
  tags: ['Instance', 'Extent', 'Map', 'CoordinateSystem.epsg3857'],
  docs: ['pages/giro3d-org/tutorials/getting-started.md', 'repo/src/core/Instance.ts', 'repo/src/core/geographic/Extent.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
