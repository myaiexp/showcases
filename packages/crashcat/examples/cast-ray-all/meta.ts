// crashcat example: Cast Ray: All
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cast Ray: All',
  summary:
    "A ray slides across a row of solids; the all collector keeps every hit along it, shown as dots in the order the ray meets them.",
  section: 'Queries',
  tags: ['castRay', 'createAllCastRayCollector', 'CastRayStatus', 'AllCastRayCollector.hits'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/collision/cast-ray-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
