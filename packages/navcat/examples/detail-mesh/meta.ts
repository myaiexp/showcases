// navcat example: Detail mesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Detail mesh",
  summary:
    "Step 6 continued. buildPolyMeshDetail samples the compact heightfield inside every polygon and adds triangles where the ground departs from the flat polygon; createPolyMeshDetailHelper draws the result, here on the courtyard ramp.",
  section: 'Generation Pipeline',
  tags: ['buildPolyMeshDetail', 'PolyMeshDetail', 'createPolyMeshDetailHelper'],
  docs: ['repo/README.md', 'repo/src/generate/poly-mesh-detail.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
