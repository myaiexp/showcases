// melonjs example: Mesh Materials: Emissive, Specular, Cutout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mesh Materials: Emissive, Specular, Cutout',
  summary:
    'A hand-built Mesh takes the settings a material file would state: emissive self-illumination, specular with shininess for a highlight, and alphaCutoff to discard texels of a fence texture.',
  section: '3D',
  tags: ['emissive', 'specular', 'shininess', 'alphaCutoff', 'textureFilter', 'Mesh', 'setTint'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
