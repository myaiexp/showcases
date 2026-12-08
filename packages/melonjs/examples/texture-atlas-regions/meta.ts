// melonjs example: TextureAtlas: named regions, sprites and animations from a packer-style JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'TextureAtlas: named regions, sprites and animations from a packer-style JSON',
  summary:
    'A frames-array JSON describes eight named regions of the hero sheet. The atlas makes single sprites with createSpriteFromName and a ready-made animated sprite with createAnimationFromName.',
  section: 'Sprites and animation',
  tags: ['TextureAtlas', 'createSpriteFromName', 'createAnimationFromName', 'Sprite.addAnimation'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-sprites-and-animation/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
