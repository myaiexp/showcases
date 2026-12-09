// niivue example: Pick a Point on the Surface
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pick a Point on the Surface',
  summary:
    'With isDepthPickMesh on, clicking a 3D render finds the mesh surface under the pointer and moves the crosshair there, so you can read its location in millimetres.',
  section: 'Meshes',
  tags: ['isDepthPickMesh', 'locationChange', 'meshes'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/docs/docs/events.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
