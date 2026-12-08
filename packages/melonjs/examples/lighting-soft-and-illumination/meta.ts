// melonjs example: Soft Light Edges and illuminationOnly
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Soft Light Edges and illuminationOnly',
  summary:
    'A hard light has full light inside its radius and full dark outside; softness fades it. A second, larger light with illuminationOnly cuts the darkness open wider than a torch glow without drawing anything of its own.',
  section: 'Lighting',
  tags: ['Light2d', 'softness', 'illuminationOnly', 'ambientLight', 'blendMode'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-lighting/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
