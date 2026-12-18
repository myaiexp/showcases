// phaser example: Firefly Meadow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Firefly Meadow',
  summary:
    'Up to 400,000 fireflies on one SpriteGPULayer: each member is added once with animated x, y and alpha (base, amplitude, duration, ease), and the GPU plays every animation in a single draw call.',
  section: 'Highlights',
  tags: ['add.spriteGPULayer', 'addMember', 'MemberAnimation', 'tintBlend', 'setBlendMode'],
  docs: [
    'repo/skills/v4-new-features/SKILL.md',
    'repo/src/gameobjects/spritegpulayer/typedefs/Member.js',
    'repo/src/gameobjects/spritegpulayer/typedefs/MemberAnimation.js',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
