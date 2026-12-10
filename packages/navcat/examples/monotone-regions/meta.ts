// navcat example: Monotone regions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Monotone regions",
  summary:
    "The fast alternative to the watershed. buildRegionsMonotone sweeps along the grid and never makes holes or overlaps, but it cuts the floor into long thin strips, drawn here by createCompactHeightfieldRegionsHelper.",
  section: 'Generation Pipeline',
  tags: ['buildRegionsMonotone', 'createCompactHeightfieldRegionsHelper'],
  docs: ['repo/README.md', 'repo/src/generate/compact-heightfield-regions.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
