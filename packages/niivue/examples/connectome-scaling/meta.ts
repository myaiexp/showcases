// niivue example: Node and Edge Size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Node and Edge Size',
  summary:
    'A node\'s radius is its sizeValue times nodeScale, an edge\'s radius is its strength times edgeScale. Changing either property of the loaded connectome rebuilds the picture.',
  section: 'Connectomes',
  tags: ['nodeScale', 'edgeScale', 'setMeshProperty', 'loadConnectome'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvconnectome.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
