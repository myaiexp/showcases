// a5 example: Compaction Mosaic
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Compaction Mosaic",
  summary:
    "Spain's compacted covering drawn cell by cell, coloured by resolution, so the mixed sizes show their overlaps and gaps. It flips to the uncompacted cells, with the count against the stored length.",
  section: "Highlights",
  tags: ["getResolution", "isCompactionMarker", "uncompact", "count", "polygonToCells"],
  docs: ["repo/docs/api-reference/compaction.md", "repo/docs/api-reference/indexing.md", "repo/docs/api-reference/hierarchy.md", "repo/docs/api-reference/coverings.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
