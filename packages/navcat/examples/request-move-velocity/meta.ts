// navcat example: Steering by velocity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Steering by velocity',
  summary:
    'Eight agents with no target at all: crowd.requestMoveVelocity sets a desired velocity every frame, here a circle round the plaza or, with the toggle, a pull toward the pointer. Avoidance and the navmesh still apply.',
  section: 'Crowd Simulation',
  tags: ['crowd.requestMoveVelocity', 'AgentTargetState', 'crowd.update'],
  docs: ['repo/blocks/agents/crowd.ts', 'repo/README.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
