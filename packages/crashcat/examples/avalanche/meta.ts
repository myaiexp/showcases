// crashcat example: Avalanche
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Avalanche',
  summary:
    'A stream of boxes, spheres, capsules, cylinders and convex hulls tumbles down a tilted slab, round a row of posts and into a heap; heavy balls plough through it.',
  section: 'Highlights',
  tags: ['rigidBody.create', 'convexHull.create', 'rigidBody.setTransform', 'rigidBody.setLinearVelocity', 'updateWorld'],
  docs: ['repo/README.md', 'repo/src/body/rigid-body.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
