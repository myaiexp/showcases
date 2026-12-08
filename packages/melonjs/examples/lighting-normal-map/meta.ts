// melonjs example: Per-Pixel Lighting with a Normal Map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Per-Pixel Lighting with a Normal Map',
  summary:
    'A Sprite given a normalMap responds to light direction, not just brightness: a Light2d sweeping across a dome slab shades the relief on WebGL. lightHeight sets how grazing the light is, and ambientLightingColor lifts the unlit side from black.',
  section: 'Lighting',
  tags: ['normalMap', 'Light2d', 'lightHeight', 'ambientLightingColor', 'ambientLight', 'illuminationOnly', 'Sprite'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-lighting/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
