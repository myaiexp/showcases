// niivue example: A Mesh From Vertices
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Mesh From Vertices',
  summary:
    'new NVMesh(pts, tris, name, rgba255, opacity, visible, gl) builds a mesh from arrays you compute, and addMesh puts it in the scene. Triangles are counter-clockwise. Here a torus is generated in code.',
  section: 'Meshes',
  tags: ['NVMesh', 'addMesh', 'removeMesh', 'pts', 'tris'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
