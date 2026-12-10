// crashcat example: Query Filter: Groups and Masks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Query Filter: Groups and Masks',
  summary:
    "Posts belong to three collision groups; the query filter's collisionGroups and collisionMask pick which groups the rays can hit, and the check boxes flip the mask bits.",
  section: 'Queries',
  tags: ['filter.create', 'Filter.collisionGroups', 'Filter.collisionMask', 'filter.shouldPairCollide', 'rigidBody.collisionGroups'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/filter.ts', 'repo/src/body/rigid-body.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
