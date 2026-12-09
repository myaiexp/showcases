// niivue example: Statistic on the Surface
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Statistic on the Surface',
  summary:
    'A layer made from a function of each vertex\'s position becomes a statistical overlay. Raising cal_min hides weak values, so the blobs shrink to their peaks.',
  section: 'Meshes',
  tags: ['layers', 'setMeshLayerProperty', 'cal_min', 'colormap', 'isTransparentBelowCalMin'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
