// niivue example: Volume Render Illumination
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Volume Render Illumination',
  summary:
    'setVolumeRenderIllumination(amount) mixes a matcap lighting term into the ray-cast render: 0 is flat and matte, towards 1 the folds of the brain read as a lit surface.',
  section: 'Volume Rendering',
  tags: ['setVolumeRenderIllumination', 'SLICE_TYPE.RENDER'],
  docs: ['repo/packages/docs/docs/layouts.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
