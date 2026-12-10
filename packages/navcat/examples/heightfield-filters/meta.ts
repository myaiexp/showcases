// navcat example: Heightfield filters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Heightfield filters",
  summary:
    "The three filters run on the heightfield after rasterizing: low-hanging obstacles, ledge spans and low-height spans. Toggle each to see which spans it strips of their walkable flag.",
  section: 'Generation Pipeline',
  tags: ['filterLowHangingWalkableObstacles', 'filterLedgeSpans', 'filterWalkableLowHeightSpans', 'createHeightfieldHelper'],
  docs: ['repo/README.md', 'repo/src/generate/heightfield.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
