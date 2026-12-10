// navcat example: Obstacle avoidance samples
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Obstacle avoidance samples',
  summary:
    'One agent with debugObstacleAvoidance walks into an oncoming flow. Every velocity it sampled this frame is a dot coloured by penalty, and an arrow marks the velocity it chose.',
  section: 'Crowd Simulation',
  tags: ['debugObstacleAvoidance', 'obstacleAvoidanceDebugData', 'OBSTACLE_AVOIDANCE'],
  docs: ['repo/blocks/agents/crowd.ts', 'repo/blocks/agents/obstacle-avoidance.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
