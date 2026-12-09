// niivue example: Thin Out Streamlines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Thin Out Streamlines',
  summary:
    'fiberDecimationStride keeps one streamline in every N: 1 shows all, 2 half, 10 a tenth. A light way to see the shape of a dense tractogram.',
  section: 'Tractography',
  tags: ['fiberDecimationStride', 'setMeshProperty'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
