// crashcat example: Cast Ray: Closest
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cast Ray: Closest',
  summary:
    "A ray sweeps across a field of solids; the closest collector reports the nearest hit, drawn as a dot with the surface normal at that point.",
  section: 'Queries',
  tags: ['castRay', 'createClosestCastRayCollector', 'createDefaultCastRaySettings', 'CastRayStatus', 'rigidBody.getSurfaceNormal', 'filter.create'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/collision/cast-ray-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
