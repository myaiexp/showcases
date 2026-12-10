// navcat example: Rasterize into a heightfield
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Rasterize into a heightfield",
  summary:
    "Step 2 of the pipeline. createHeightfield makes a grid of columns, rasterizeTriangles drops each triangle into the columns it covers as solid spans, and createHeightfieldHelper draws the spans as boxes.",
  section: 'Generation Pipeline',
  tags: ['createHeightfield', 'calculateMeshBounds', 'calculateGridSize', 'rasterizeTriangles', 'createHeightfieldHelper'],
  docs: ['repo/README.md', 'repo/src/generate/heightfield.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
