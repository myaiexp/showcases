// crashcat example: Query Filter: Body Filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Query Filter: Body Filter',
  summary:
    "A fan of rays crosses a heap of crates, some static and some dynamic, plus a tagged player pawn; a bodyFilter callback ignores the player or accepts only dynamic bodies.",
  section: 'Queries',
  tags: ['Filter.bodyFilter', 'filter.create', 'rigidBody.userData', 'MotionType'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/filter.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
