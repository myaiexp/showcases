// phaser example: Cliff Runner
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cliff Runner',
  summary:
    'A runner crosses a 140-column level made from a plain array: Arcade Physics collides it with the tilemap layer, an overlap collects coins, and the camera follows inside the level bounds.',
  section: 'Highlights',
  tags: [
    'make.tilemap',
    'addTilesetImage',
    'createLayer',
    'setCollision',
    'physics.add.collider',
    'physics.add.overlap',
    'staticGroup',
    'startFollow',
    'setScrollFactor',
    'tileSprite',
  ],
  docs: [
    'repo/skills/tilemaps/SKILL.md',
    'repo/src/tilemaps/typedefs/TilemapConfig.js',
    'repo/skills/physics-arcade/SKILL.md',
    'repo/skills/cameras/SKILL.md',
    'repo/skills/particles/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
