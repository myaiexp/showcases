// niivue example: React to Rotation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'React to Rotation',
  summary:
    'azimuthElevationChange fires whenever the 3D camera turns. Here the handler turns the angle into a hue and repaints the surface with setMeshProperty, so the colour follows the rotation.',
  section: 'Events',
  tags: ['azimuthElevationChange', 'addEventListener', 'setMeshProperty', 'rgba255'],
  docs: [
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/events.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
