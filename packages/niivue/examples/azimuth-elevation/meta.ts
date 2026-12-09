// niivue example: Azimuth and Elevation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Azimuth and Elevation',
  summary:
    'setRenderAzimuthElevation(azimuth, elevation) points the 3D camera: azimuth turns around the head, elevation tips it up or down. The sliders drive both, and the scene\'s numbers follow your mouse drags.',
  section: 'Volume Rendering',
  tags: ['setRenderAzimuthElevation', 'scene', 'renderAzimuth', 'renderElevation'],
  docs: ['repo/packages/niivue/src/niivue/index.ts', 'repo/packages/docs/docs/layouts.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
