// giro3d example: MapControls options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'MapControls options',
  summary: 'The three.js MapControls that drive the camera over a map, with live distance limits, tilt limit, damping, panning mode and auto-rotation.',
  section: 'Camera and Controls',
  tags: ['MapControls', 'View.setControls', 'maxPolarAngle', 'enableDamping', 'screenSpacePanning'],
  docs: ['repo/src/renderer/View.ts', 'repo/ARCHITECTURE.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
