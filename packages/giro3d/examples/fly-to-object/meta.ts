// giro3d example: Fly to an object
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fly to an object',
  summary: 'View.getDefaultPointOfView frames each object and View.goTo applies the views blended along a flight, so the camera glides between a cube, a sphere and a cone.',
  section: 'Camera and Controls',
  tags: ['View.getDefaultPointOfView', 'View.goTo', 'PointOfView', 'MapControls'],
  docs: ['repo/src/renderer/View.ts', 'repo/src/core/PointOfView.ts', 'repo/src/core/HasDefaultPointOfView.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
