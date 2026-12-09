// niivue example: Colormap Alpha Haze
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colormap Alpha Haze',
  summary:
    'The A array of a colormap sets opacity in a volume render. With the darkest node at alpha 0 the air is invisible; at alpha 6 the brain sits in a faint haze.',
  section: 'Colormaps',
  tags: ['addColormap', 'A', 'SLICE_TYPE.RENDER', 'setSliceType'],
  docs: ['repo/packages/docs/docs/colormaps2.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
