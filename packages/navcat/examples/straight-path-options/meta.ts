// navcat example: Crossing points in straight paths
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Crossing points in straight paths',
  summary:
    'findStraightPath normally returns only corners. FindStraightPathOptions.AREA_CROSSINGS adds a point where the route enters a different area, ALL_CROSSINGS one at every polygon edge. Point flags mark START and END.',
  section: 'Querying',
  tags: ['findStraightPath', 'FindStraightPathOptions', 'StraightPathPointFlags'],
  docs: ['repo/README.md', 'repo/src/query/find-straight-path.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
