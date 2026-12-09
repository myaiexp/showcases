// niivue example: CT Bone Render
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CT Bone Render',
  summary:
    'A CT colormap works in 3D too. With ct_bones the render keeps only dense bone, so the skull, the vertebra and the electrode beads of the generated head stand out.',
  section: 'Volume Rendering',
  tags: ['ct_bones', 'setColormap', 'SLICE_TYPE.RENDER', 'setVolumeRenderIllumination'],
  docs: ['repo/packages/docs/docs/ct.mdx', 'repo/packages/docs/docs/layouts.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
