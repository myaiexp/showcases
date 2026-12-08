// melonjs example: An OBJ Model Handed to a Mesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'An OBJ Model Handed to a Mesh',
  summary:
    'An OBJ model written as text in code is preloaded under type obj from a data URI and given to a Mesh by name; the OBJ carries its own normals so the mesh can be lit, and rightHanded true bridges the Y-up convention by rotation instead of mirroring.',
  section: '3D',
  tags: ['obj', 'Mesh', 'model', 'rightHanded', 'loader.getOBJ', 'lit', 'Light3d'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d-assets/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
