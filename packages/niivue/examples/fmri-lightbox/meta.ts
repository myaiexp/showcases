// niivue example: fMRI Lightbox
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'fMRI Lightbox',
  summary:
    'A lightbox built with setSliceMosaicString shows a t-map thresholded at |t| > 3 with warm positive and winter negative colormaps, with a colorbar for the overlay only.',
  section: 'Highlights',
  tags: ['setSliceMosaicString', 'colormapNegative', 'cal_minNeg', 'cal_maxNeg', 'isColorbar', 'colorbarVisible'],
  docs: [
    'repo/packages/docs/docs/thresholding.mdx',
    'repo/packages/docs/docs/layouts.mdx',
    'repo/packages/docs/docs/colormaps.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
