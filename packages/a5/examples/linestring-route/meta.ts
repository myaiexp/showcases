// a5 example: Multi-Waypoint Route
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Multi-Waypoint Route",
  summary: "lineStringToCells over a route from Paris through Lyon to Nice: the cells under each leg. Click the map to add waypoints and watch the route grow.",
  section: "Indexing",
  tags: ["lineStringToCells", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
