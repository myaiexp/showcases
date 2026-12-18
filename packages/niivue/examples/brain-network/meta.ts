// niivue example: Brain Network
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brain Network',
  summary:
    'A connectome written as JSON (nodes in millimetres, edges by index, node and edge colormaps and scales) and passed to loadConnectome, inside translucent cortical surfaces.',
  section: 'Highlights',
  tags: ['loadConnectome', 'nodes', 'edges', 'nodeScale', 'edgeColormap', 'addMeshesFromUrl'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/nvconnectome.ts',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
