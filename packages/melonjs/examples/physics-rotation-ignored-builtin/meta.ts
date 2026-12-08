// melonjs example: Rotation does not collide in the built-in solver
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rotation does not collide in the built-in solver',
  summary:
    'A bar turns on screen while its body stays an unrotated rectangle: balls land on the outline, not on the drawn bar. This is the SAT world\'s quirk and the main reason to move to a rigid-body adapter.',
  section: 'Physics',
  tags: ['bodyDef', 'Rect', 'currentTransform', 'Renderable.rotate', 'adapter.getBodyShapes'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
