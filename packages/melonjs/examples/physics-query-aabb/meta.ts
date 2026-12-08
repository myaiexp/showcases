// melonjs example: queryAABB: which bodies overlap a rectangle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'queryAABB: which bodies overlap a rectangle',
  summary:
    'A search window slides over a field of static crates, and every renderable that queryAABB returns for its rectangle is lit. The built-in adapter returns bodies and any other non-kinematic renderable.',
  section: 'Physics',
  tags: ['adapter.queryAABB', 'Rect', 'Renderable.update', 'isKinematic'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
