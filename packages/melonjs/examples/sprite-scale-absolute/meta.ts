// melonjs example: scale() is multiplicative: reset currentTransform for absolute scaling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'scale() is multiplicative: reset currentTransform for absolute scaling',
  summary:
    'Calling scale every frame compounds, so the left sprite runs away to a clamp. The right one resets currentTransform first and scales to an absolute value that follows a sine.',
  section: 'Sprites and animation',
  tags: ['Renderable.scale', 'currentTransform.identity', 'Sprite'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-sprites-and-animation/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-performance/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
