// niivue example: Streamlines in 3D
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Streamlines in 3D',
  summary:
    'A tractography file (TCK here, three bundles: corpus callosum, corticospinal and arcuate) loads with loadMeshes like any mesh. Streamlines are coloured by their direction: red left-right, green front-back, blue up-down.',
  section: 'Tractography',
  tags: ['loadMeshes', 'tracts', 'fiberColor', 'SLICE_TYPE.RENDER'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvmesh.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
