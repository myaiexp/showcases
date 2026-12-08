// a5 example: Boundary Segments
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Boundary Segments",
  summary: "The cells of the coarsest resolutions with each edge split into 1, 2, 'auto' or 10 segments. Coarse cells need the extra points to follow their curved edges; the readout counts them.",
  section: "Indexing",
  tags: ["cellToBoundary", "cellToChildren"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/technical/teohedron.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
