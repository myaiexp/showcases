// melonjs example: slerp keeps a direction's length; lerp cuts the corner
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'slerp keeps a direction\'s length; lerp cuts the corner',
  summary:
    'A unit vector turns from one direction to another by lerp and by slerp. The lerp tip dives inside the circle and slows at the ends, while the slerp tip rides the circle at a constant angular rate.',
  section: 'Math',
  tags: ['Vector2d.lerp', 'Vector2d.slerp', 'Vector2d.normalize', 'Vector2d.length'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-math/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
