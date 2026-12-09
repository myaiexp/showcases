// niivue example: Mesh Colour and Opacity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mesh Colour and Opacity',
  summary:
    'setMeshProperty changes a loaded mesh on the fly: its base colour (rgba255), opacity and visibility, addressed by the mesh\'s index.',
  section: 'Meshes',
  tags: ['setMeshProperty', 'rgba255', 'opacity', 'visible'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
