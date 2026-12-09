// niivue example: Mesh on the Slices
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mesh on the Slices',
  summary:
    'In 2D views a mesh is drawn where it passes within meshThicknessOn2D millimetres of the slice: 0 hides it, Infinity shows it whole, a small number shows a thin cut.',
  section: 'Meshes',
  tags: ['meshThicknessOn2D', 'setMeshThicknessOn2D', 'loadMeshes'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/docs/docs/options.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
