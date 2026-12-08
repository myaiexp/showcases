// melonjs example: A Torch That Follows the Player
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Torch That Follows the Player',
  summary:
    'Lights are renderables, so one follows an entity by position or rides as its child. A walker crosses a dark tiled room with a torch Light2d and a wide illuminationOnly cutout beside it, and the map shows through only where the light reaches.',
  section: 'Lighting',
  tags: ['Light2d', 'addChild', 'illuminationOnly', 'softness', 'ambientLight', 'level.load', 'Sprite'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-lighting/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-tilemaps/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
