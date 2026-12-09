// niivue example: Colormap Shortcuts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colormap Shortcuts',
  summary:
    'A colormap needs only R, G and B. Leave out I and the nodes spread evenly; leave out A and the first node is transparent while the rest are translucent. Shown in a volume render.',
  section: 'Colormaps',
  tags: ['addColormap', 'R', 'G', 'B', 'SLICE_TYPE.RENDER'],
  docs: ['repo/packages/docs/docs/colormaps2.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
