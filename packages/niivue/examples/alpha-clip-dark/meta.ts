// niivue example: Clip Dark Voxels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Clip Dark Voxels',
  summary:
    'With isAlphaClipDark on, background voxels the colormap maps to zero alpha become fully transparent instead of showing at reduced opacity. Shown on a CT head whose air and soft tissue fall below the window.',
  section: 'Thresholding',
  tags: ['isAlphaClipDark', 'updateGLVolume', 'ct_bones'],
  docs: ['repo/packages/docs/docs/thresholding.mdx', 'repo/packages/docs/docs/ct.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
