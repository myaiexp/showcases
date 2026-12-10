// crashcat example: Cast Ray vs Shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cast Ray vs Shape',
  summary:
    "A fan of rays is cast straight at one rotating convex hull with castRayVsShape, with no world or body involved; the hits are dots on the hull's surface.",
  section: 'Queries',
  tags: ['castRayVsShape', 'createClosestCastRayCollector', 'createDefaultCastRaySettings', 'convexHull.create', 'EMPTY_SUB_SHAPE_ID'],
  docs: ['repo/README.md', 'repo/src/collision/narrowphase.ts', 'repo/src/collision/cast-ray-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
