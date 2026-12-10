// crashcat example: Collide Shape: All (Explosion)
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Collide Shape: All (Explosion)',
  summary:
    "A stack of crates sits under a blast radius; every few seconds an explosion sphere is collided against the world and each overlapped body is pushed away from the centre.",
  section: 'Queries',
  tags: ['collideShape', 'createAllCollideShapeCollector', 'rigidBody.addLinearVelocity', 'sphere.create'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/collision/collide-shape-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
