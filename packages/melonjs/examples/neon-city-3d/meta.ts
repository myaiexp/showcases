// melonjs example: Neon city: InstancedMesh, Camera3d orbit, Light3d and fog
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Neon city: InstancedMesh, Camera3d orbit, Light3d and fog',
  summary:
    'Hundreds of buildings drawn as one InstancedMesh of a unit box built from raw vertices, each with its own transform, colour and emissive glow. A Stage owns its Camera3d, which orbits the city through distance fog under a directional and an ambient Light3d, over a ground Mesh with a repeated texture.',
  section: 'Highlights',
  tags: ['InstancedMesh', 'setInstance', 'setInstanceColor', 'setInstanceData', 'Mesh', 'Camera3d', 'orbit', 'setFog', 'Light3d', 'Matrix3d', 'Stage cameras'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
