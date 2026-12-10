// crashcat example: Estimate Collision Response
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Estimate Collision Response',
  summary:
    "Two bodies fly into each other in zero gravity; in the listener's onContactAdded, estimateCollisionResponse predicts their velocities after the hit before the solver runs, and the predicted velocity arrows (yellow) are compared with the actual ones a moment later (white).",
  section: 'Collision Algorithms',
  tags: ['estimateCollisionResponse', 'createCollisionEstimationResult', 'Listener.onContactAdded', 'ContactSettings.combinedFriction', 'ContactManifold'],
  docs: ['repo/README.md', 'repo/src/collision/estimate-collision-response.ts', 'repo/src/listener.ts', 'repo/src/manifold/manifold.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
