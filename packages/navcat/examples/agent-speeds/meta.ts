// navcat example: Agent speeds and acceleration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Agent speeds and acceleration',
  summary:
    'Eight lanes, eight agents, one finish line. Each has its own maxSpeed and maxAcceleration, so a fast but sluggish agent loses a short race to a slower one that gets up to speed at once. The finish order is printed.',
  section: 'Crowd Simulation',
  tags: ['maxSpeed', 'maxAcceleration', 'crowd.addAgent', 'crowd.requestMoveTarget'],
  docs: ['repo/blocks/agents/crowd.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
