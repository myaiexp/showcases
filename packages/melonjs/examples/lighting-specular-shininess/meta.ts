// melonjs example: Specular Highlights with shininess
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Specular Highlights with shininess',
  summary:
    'shininess on a normal-mapped sprite adds a specular glint that slides across the surface as the light moves: low values give a broad sheen, high ones a tight spot, and 0 is matte. Each light adds a highlight in its own colour.',
  section: 'Lighting',
  tags: ['shininess', 'normalMap', 'Light2d', 'specular', 'ambientLightingColor'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-lighting/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
