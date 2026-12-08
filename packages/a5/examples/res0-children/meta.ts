// a5 example: Five Children at Resolution 0
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Five Children at Resolution 0",
  summary: "A resolution-0 cell has five children, the quintants of its dodecahedron face; every other cell has four. Step through the twelve origins and compare a resolution-0 parent with a resolution-1 one.",
  section: "Hierarchy",
  tags: ["cellToChildren", "getRes0Cells", "cellToBoundary", "cellToLonLat"],
  docs: ["repo/docs/api-reference/hierarchy.md", "repo/docs/technical/index-encoding.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
