// niivue example: Curvature Layer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Curvature Layer',
  summary:
    'A layer file can hold folding depth per vertex. Coloured grey, it shades gyri and sulci the way surface renderers show curvature. cal_min and cal_max set the grey range.',
  section: 'Meshes',
  tags: ['layers', 'vertexLayer', 'cal_min', 'cal_max', 'setMeshLayerProperty'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
