// melonjs example: InstancedMesh: One Draw, Hundreds of Cubes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'InstancedMesh: One Draw, Hundreds of Cubes',
  summary:
    'An InstancedMesh draws one geometry many times in a single draw call; setInstance places each copy with a Matrix3d and instanceColors with setInstanceColor gives each its own colour. Here a field of 400 columns ripples.',
  section: '3D',
  tags: ['InstancedMesh', 'instanceCount', 'setInstance', 'setInstanceColor', 'instanceColors', 'Matrix3d', 'markInstancesDirty'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
