// navcat example: Raw contours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Raw contours",
  summary:
    "Step 5 of the pipeline. buildContours walks the border of each region and keeps both a raw outline, one vertex per voxel edge, and a simplified one; createRawContoursHelper draws the raw ones.",
  section: 'Generation Pipeline',
  tags: ['buildContours', 'ContourSet', 'createRawContoursHelper'],
  docs: ['repo/README.md', 'repo/src/generate/contour-set.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
