// crashcat example: Mouse Picking
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mouse Picking',
  summary:
    "Click a crate to pick it with a camera ray: castRay finds the body under the pointer, the hit point is marked and the crate gets a kick; in the card a scripted pointer does the clicking.",
  section: 'Queries',
  tags: ['castRay', 'createClosestCastRayCollector', 'rigidBody.addImpulseAtPosition', 'rigidBody.getSurfaceNormal'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/body/rigid-body.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
