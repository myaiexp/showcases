// crashcat example: GJK: Cast Shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'GJK: Cast Shape',
  summary:
    "A sphere is swept at a spinning convex hull with gjkCastShape, which returns the lambda of first contact and the contact points; a ghost sphere shows where the sweep stops.",
  section: 'Collision Algorithms',
  tags: ['gjkCastShape', 'createGjkCastShapeResult', 'createSupport', 'setSphereSupport', 'setHullSupport'],
  docs: ['repo/README.md', 'repo/src/collision/gjk.ts', 'repo/src/collision/support.ts', 'repo/src/collision/penetration.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
