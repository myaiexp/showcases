// melonjs example: Point, Spot and Directional Lights
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Point, Spot and Directional Lights',
  summary:
    'Light3d takes one options object: directional lights have a direction, point and spot lights a position and range, spot lights cone angles. A point light circles a field of spheres and a spot light sweeps a floor.',
  section: '3D',
  tags: ['Light3d', 'point', 'spot', 'directional', 'ambient', 'range', 'innerConeAngle', 'outerConeAngle', 'position'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
