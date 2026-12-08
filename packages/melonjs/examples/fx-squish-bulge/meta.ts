// melonjs example: Squash and Stretch with SquishEffect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Squash and Stretch with SquishEffect',
  summary:
    'SquishEffect bulges a sprite middle out or pinches it in; paired with a scaleY about the feet and a bulge of 1 - scaleY it gives volume-keeping squash and stretch, applied from the sprite update().',
  section: 'Effects and shaders',
  tags: ['SquishEffect', 'setBulge', 'currentTransform', 'Sprite.update', 'Tween.Easing.Back'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
