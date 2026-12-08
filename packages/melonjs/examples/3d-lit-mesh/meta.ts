// melonjs example: A Lit Mesh under a Camera3d
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Lit Mesh under a Camera3d',
  summary:
    'The 3D opt-in is cameraClass: Camera3d. A Mesh built from vertex arrays in code takes a texture and lit: true, and a directional plus an ambient Light3d shade it; the sun direction is a slider.',
  section: '3D',
  tags: ['Camera3d', 'cameraClass', 'Mesh', 'Light3d', 'lit', 'orbit', 'setClipPlanes'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
