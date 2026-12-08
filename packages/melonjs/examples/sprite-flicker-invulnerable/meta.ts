// melonjs example: Sprite flicker: blinking while invulnerable
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sprite flicker: blinking while invulnerable',
  summary:
    'flicker(ms, callback) blinks a sprite for a time and runs the callback when it ends, with this set to the sprite. The hit button starts one, and isFlickering reports it.',
  section: 'Sprites and animation',
  tags: ['Sprite.flicker', 'Sprite.isFlickering', 'Sprite.setCurrentAnimation'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-sprites-and-animation/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
