// crashcat example: Floating Capsule Controller
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Floating Capsule Controller',
  summary:
    "A dynamic capsule that never tips over (its rotation degrees of freedom are locked) hovers on a spring driven by a downward ray, so it glides over bumps; forces steer it. In the full view WASD or the arrow keys drive it and space jumps.",
  section: 'Character Controllers',
  tags: ['dof', 'allowedDegreesOfFreedom', 'castRay', 'createClosestCastRayCollector', 'rigidBody.addForce', 'Filter.bodyFilter'],
  docs: ['repo/README.md', 'repo/src/body/dof.ts', 'repo/src/body/rigid-body.ts', 'repo/src/query.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
