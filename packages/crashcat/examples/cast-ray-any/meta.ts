// crashcat example: Cast Ray: Any
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cast Ray: Any',
  summary:
    "A sentry on the left checks line of sight to a target sliding behind two pillars; the any collector stops at the first hit, so the beam is green when clear and red when blocked.",
  section: 'Queries',
  tags: ['castRay', 'createAnyCastRayCollector', 'CastRayStatus', 'rigidBody.setPosition'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/collision/cast-ray-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
