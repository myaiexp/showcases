// melonjs example: Vector methods mutate this: copy before you change
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vector methods mutate this: copy before you change',
  summary:
    'add, normalize and scale change the vector they are called on and return it, so chains work in place. The read-out shows a and b before and after, and copy() keeps an original that clone-less code would lose.',
  section: 'Math',
  tags: ['Vector2d.add', 'Vector2d.normalize', 'Vector2d.scale', 'Vector2d.copy', 'Vector2d.cross', 'Vector2d.dot', 'Vector2d.negate'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-math/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
