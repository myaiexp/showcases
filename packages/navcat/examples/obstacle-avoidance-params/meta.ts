// navcat example: Obstacle avoidance parameters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Obstacle avoidance parameters',
  summary:
    'Two floors host the same head-on crossing. Agents on the left use a cheap ObstacleAvoidanceParams set (few adaptive divisions, rings and depth), those on the right a thorough one, both copied from DEFAULT_OBSTACLE_AVOIDANCE_PARAMS. A running overlap time compares them.',
  section: 'Crowd Simulation',
  tags: ['DEFAULT_OBSTACLE_AVOIDANCE_PARAMS', 'ObstacleAvoidanceParams', 'adaptiveDivs', 'adaptiveRings', 'adaptiveDepth'],
  docs: ['repo/blocks/agents/crowd.ts', 'repo/blocks/agents/obstacle-avoidance.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
