// melonjs example: Spawn Entities from Tiled Objects
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spawn Entities from Tiled Objects',
  summary:
    'registerObjectClass binds a Tiled object class name to your own Renderable before level.load; each coin object in the map arrives as a Coin built with the object position and its custom properties on settings.',
  section: 'Tilemaps',
  tags: ['registerObjectClass', 'TMXObject', 'settings', 'level.load', 'objectgroup', 'Sprite', 'getChildByType'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-tilemaps/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
