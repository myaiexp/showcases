// niivue example: Cortical Surface With Overlays
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cortical Surface With Overlays',
  summary:
    'Two hemisphere meshes loaded with loadMeshes, each with a folding-depth layer in grey and a statistical layer in warm colours on top. Layers are per-vertex values on the surface.',
  section: 'Meshes',
  tags: ['loadMeshes', 'layers', 'NVMeshLayerDefaults', 'colormap', 'SLICE_TYPE.RENDER'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
