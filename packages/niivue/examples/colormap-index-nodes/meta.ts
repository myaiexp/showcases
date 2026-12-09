// niivue example: Colormap Index Nodes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colormap Index Nodes',
  summary:
    'The I array places each colour node between 0 and 255. Moving the middle red node from 85 towards 170 widens the black-to-red part of the gradient.',
  section: 'Colormaps',
  tags: ['addColormap', 'I', 'setColormap'],
  docs: ['repo/packages/docs/docs/colormaps2.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
