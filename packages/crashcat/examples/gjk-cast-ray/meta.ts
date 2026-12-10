// crashcat example: GJK: Cast Ray
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'GJK: Cast Ray',
  summary:
    "A fan of rays is fired at a spinning convex hull with gjkCastRay; each reports whether it hit and the lambda along the ray, drawn as a dot where it lands.",
  section: 'Collision Algorithms',
  tags: ['gjkCastRay', 'createGjkCastRayResult', 'createSupport', 'setHullSupport'],
  docs: ['repo/README.md', 'repo/src/collision/gjk.ts', 'repo/src/collision/support.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
