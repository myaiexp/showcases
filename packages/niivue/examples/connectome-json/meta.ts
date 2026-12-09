// niivue example: A Connectome From JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Connectome From JSON',
  summary:
    'A connectome is a plain JSON object: nodes with a position, a colour value and a size, and edges naming two nodes with a strength. loadConnectome draws it as balls and sticks.',
  section: 'Connectomes',
  tags: ['loadConnectome', 'nodes', 'edges', 'nodeScale', 'edgeScale'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvconnectome.ts',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
