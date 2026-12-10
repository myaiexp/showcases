// navcat example: Distance field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Distance field",
  summary:
    "Step 4 of the pipeline. buildDistanceField measures how far each walkable span is from a wall or edge, and createCompactHeightfieldDistancesHelper shades it from dark at the walls to bright in open ground.",
  section: 'Generation Pipeline',
  tags: ['buildDistanceField', 'maxDistance', 'createCompactHeightfieldDistancesHelper'],
  docs: ['repo/README.md', 'repo/src/generate/compact-heightfield-regions.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
