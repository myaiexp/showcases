// niivue example: Positive and Negative Colormaps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Positive and Negative Colormaps',
  summary:
    'A statistical map can use one colormap for positive values and another for negative ones. Choose the pair; setColormapNegative with an empty name hides the negatives.',
  section: 'Colormaps',
  tags: ['colormap', 'colormapNegative', 'setColormapNegative', 'setColormap'],
  docs: ['repo/packages/docs/docs/colormaps2.mdx', 'repo/packages/docs/docs/thresholding.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
