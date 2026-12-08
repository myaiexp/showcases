// a5 example: The Teohedron Tiling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The Teohedron Tiling",
  summary:
    "One origin's cells at resolutions 2 and 3 form a pentagon of irregular pentagons, then all 12 origins form the dodecahedron on a turning globe.",
  section: "Technical Details",
  tags: ["getRes0Cells", "cellToSubcells", "uncompact", "cellToBoundary"],
  docs: ["repo/docs/technical/teohedron.md", "repo/docs/technical/index-encoding.md", "repo/docs/api-reference/hierarchy.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
