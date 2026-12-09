// niivue example: Custom Colormap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Colormap',
  summary:
    'addColormap registers a colormap from arrays of red, green, blue, alpha and intensity nodes (0-255), here black to red to green. setColormap then uses it like a built-in.',
  section: 'Colormaps',
  tags: ['addColormap', 'setColormap', 'R', 'G', 'B', 'A', 'I'],
  docs: ['repo/packages/docs/docs/colormaps2.mdx', 'repo/packages/docs/docs/colormaps.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
