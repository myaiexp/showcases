// niivue example: Brain in 3D
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brain in 3D',
  summary:
    'The MNI152 template as a lit volume render with a statistical overlay inside it: SLICE_TYPE.RENDER, setVolumeRenderIllumination and setRenderAzimuthElevation.',
  section: 'Highlights',
  tags: ['SLICE_TYPE.RENDER', 'setVolumeRenderIllumination', 'setRenderAzimuthElevation', 'colormap'],
  docs: [
    'repo/packages/docs/docs/layouts.mdx',
    'repo/packages/docs/docs/thresholding.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
