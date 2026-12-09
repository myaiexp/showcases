// niivue example: Hide Short Fibers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hide Short Fibers',
  summary:
    'fiberLength is a minimum length in millimetres: streamlines shorter than it are not drawn, which is how short noisy tracks are filtered out.',
  section: 'Tractography',
  tags: ['fiberLength', 'setMeshProperty'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
