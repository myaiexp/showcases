// niivue example: Load Volumes and Meshes Together
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Load Volumes and Meshes Together',
  summary:
    'loadImages takes one list of files and works out from each name whether it is a voxel volume or a surface mesh. Here the MNI152 brain and a cortex mesh arrive in one call.',
  section: 'Loading',
  tags: ['loadImages', 'NVMesh', 'SLICE_TYPE.RENDER'],
  docs: ['repo/packages/docs/docs/loading.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
