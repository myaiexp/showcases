// crashcat example: Cast Ray: Settings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cast Ray: Settings',
  summary:
    "Rays start inside a sphere and inside a hollow triangle-mesh cube; treatConvexAsSolid and collideWithBackfaces decide whether they report a hit at the start or find the surface on the way out.",
  section: 'Queries',
  tags: ['createDefaultCastRaySettings', 'CastRaySettings.treatConvexAsSolid', 'CastRaySettings.collideWithBackfaces', 'triangleMesh.create', 'castRay'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/collision/cast-ray-vs-shape.ts', 'repo/src/query.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
