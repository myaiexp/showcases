// niivue example: Activation on the Cortex
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Activation on the Cortex',
  summary:
    'Both hemispheres carry a per-vertex statistical layer (an MZ3 scalar file) with positive and negative colormaps, drawn with the Matte mesh shader.',
  section: 'Highlights',
  tags: ['loadMeshes', 'layers', 'colormapNegative', 'useNegativeCmap', 'setMeshShader'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/docs/docs/colormaps2.mdx',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
