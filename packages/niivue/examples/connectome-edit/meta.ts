// niivue example: Add and Remove Nodes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Add and Remove Nodes',
  summary:
    'A loaded connectome mesh can be edited in place: addConnectomeNode and addConnectomeEdge grow it, deleteConnectomeNode and deleteConnectomeEdge shrink it (deleting a node removes its edges).',
  section: 'Connectomes',
  tags: ['addConnectomeNode', 'deleteConnectomeNode', 'addConnectomeEdge', 'deleteConnectomeEdge', 'updateMesh'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvconnectome.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
