// melonjs example: Ambient Darkness and Light2d Cutouts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ambient Darkness and Light2d Cutouts',
  summary:
    'The stage holds an ambient colour, a dark sheet over the scene, and each Light2d punches a hole in it and glows additively on top. Coloured lights roam a tiled room; setRadii resizes one and softness fades the hole instead of cutting it hard.',
  section: 'Lighting',
  tags: ['Light2d', 'ambientLight', 'softness', 'setRadii', 'illuminationOnly', 'state.current', 'Stage'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-lighting/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-tilemaps/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
