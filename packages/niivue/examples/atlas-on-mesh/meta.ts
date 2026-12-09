// niivue example: Atlas on a Surface
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Atlas on a Surface',
  summary:
    'A mesh layer can carry region labels too: give the layer a colormapLabel and each vertex\'s number shows as a coloured, named patch. Here the lobes of the left hemisphere are assigned from vertex position.',
  section: 'Atlases',
  tags: ['colormapLabel', 'layers', 'loadMeshes', 'vertexLayer'],
  docs: [
    'repo/packages/docs/docs/atlas.mdx',
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
