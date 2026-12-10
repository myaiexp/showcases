// navcat example: Local boundary
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Local boundary',
  summary:
    'Four agents cross a walled courtyard. Each agent.boundary holds the few closest wall segments, found with findLocalNeighbourhood and getPolyWallSegments; they are drawn in the owner colour and feed obstacle avoidance.',
  section: 'Crowd Simulation',
  tags: ['agent.boundary', 'localBoundary', 'LocalBoundarySegment', 'OBSTACLE_AVOIDANCE'],
  docs: ['repo/blocks/agents/local-boundary.ts', 'repo/blocks/agents/crowd.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
