// giro3d example: Registering a CRS
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Registering a CRS',
  summary: 'CoordinateSystem.register adds a projected system from a PROJ string, and the Instance, Extent and layers use it.',
  section: 'Getting Started',
  tags: ['CoordinateSystem.register', 'Extent', 'Instance'],
  docs: ['pages/giro3d-org/tutorials/getting-started.md', 'repo/src/core/geographic/CoordinateSystem.ts', 'repo/src/core/geographic/Extent.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
