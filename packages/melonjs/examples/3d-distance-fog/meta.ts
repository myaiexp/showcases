// melonjs example: Distance Fog and Height Falloff
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Distance Fog and Height Falloff',
  summary:
    'camera.setFog fades meshes into the distance: linear with near and far, exp2 with a density, or with heightFalloff so mist pools in low ground. Omitted colours track the renderer background.',
  section: '3D',
  tags: ['setFog', 'Camera3d', 'exp2', 'heightFalloff', 'fogHeight', 'setClipPlanes', 'fog'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
