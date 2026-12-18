// niivue example: CT Head Cutaway
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CT Head Cutaway',
  summary:
    'A CT head in Hounsfield units rendered with the ct_bones colormap, whose own min/max is a Hounsfield window that keeps only bone, opened by a clip plane given as depth, azimuth and elevation.',
  section: 'Highlights',
  tags: ['ct_bones', 'setClipPlane', 'setVolumeRenderIllumination', 'SLICE_TYPE.RENDER'],
  docs: [
    'repo/packages/docs/docs/ct.mdx',
    'repo/packages/docs/docs/colormaps2.mdx',
    'repo/packages/docs/docs/clip.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
