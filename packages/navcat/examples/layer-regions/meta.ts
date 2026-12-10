// navcat example: Layer regions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Layer regions",
  summary:
    "buildLayerRegions sweeps like the monotone partition but keeps overlapping walkable floors apart as separate layers; createCompactHeightfieldRegionsHelper colours them. It needs no distance field.",
  section: 'Generation Pipeline',
  tags: ['buildLayerRegions', 'createCompactHeightfieldRegionsHelper'],
  docs: ['repo/README.md', 'repo/src/generate/compact-heightfield-regions.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
