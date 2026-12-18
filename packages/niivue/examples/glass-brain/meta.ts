// niivue example: Glass Brain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Glass Brain',
  summary:
    'Two translucent cortical hemispheres and a tractogram rendered together with loadMeshes; streamlines become tubes with fiberRadius and take their colour from local direction with fiberColor.',
  section: 'Highlights',
  tags: ['loadMeshes', 'opacity', 'setMeshProperty', 'fiberRadius', 'fiberColor'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/docs/docs/loading.mdx',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
