// niivue example: Fiber Colour Modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fiber Colour Modes',
  summary:
    'fiberColor chooses how streamlines are coloured: Global (direction of the whole line), Local (direction at each point) or Fixed (the mesh\'s own rgba255 colour).',
  section: 'Tractography',
  tags: ['fiberColor', 'rgba255', 'setMeshProperty', 'fiberDither'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
