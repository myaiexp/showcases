// navcat example: Watershed regions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Watershed regions",
  summary:
    "Step 4 continued. buildRegions is the classic watershed partition: it floods the distance field from its peaks outwards, giving round, even regions, and createCompactHeightfieldRegionsHelper colours each one.",
  section: 'Generation Pipeline',
  tags: ['buildRegions', 'minRegionArea', 'mergeRegionArea', 'createCompactHeightfieldRegionsHelper'],
  docs: ['repo/README.md', 'repo/src/generate/compact-heightfield-regions.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
