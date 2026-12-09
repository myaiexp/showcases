// niivue example: Colormap Range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colormap Range',
  summary:
    'A colormap can carry min and max, which become the display range of any image that uses it. Here the brain is shown through a map clamped to a window you move.',
  section: 'Colormaps',
  tags: ['addColormap', 'min', 'max', 'setColormap'],
  docs: ['repo/packages/docs/docs/colormaps2.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
