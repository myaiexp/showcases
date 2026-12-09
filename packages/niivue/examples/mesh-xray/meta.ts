// niivue example: Mesh X-Ray
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mesh X-Ray',
  summary:
    'meshXRay makes meshes see-through so that far surfaces and any volume behind them show through; 0 is solid and values towards 1 are increasingly transparent.',
  section: 'Meshes',
  tags: ['meshXRay', 'loadVolumes', 'loadMeshes', 'SLICE_TYPE.RENDER'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/docs/docs/options.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
