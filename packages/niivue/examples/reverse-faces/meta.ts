// niivue example: Reverse Faces
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reverse Faces',
  summary:
    'NiiVue reads triangles counter-clockwise as front faces. reverseFaces flips the winding of a mesh, which turns it inside out for lighting; here the same surface is shown both ways.',
  section: 'Meshes',
  tags: ['reverseFaces', 'decimateHierarchicalMesh'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
