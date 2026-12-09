// niivue example: Fiber Radius
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fiber Radius',
  summary:
    'Streamlines are one-pixel lines until fiberRadius is above 0; then each is extruded into a cylinder of that radius in millimetres, with fiberSides facets.',
  section: 'Tractography',
  tags: ['setMeshProperty', 'fiberRadius', 'fiberSides'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
