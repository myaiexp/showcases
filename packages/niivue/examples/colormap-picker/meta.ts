// niivue example: Colormap Picker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colormap Picker',
  summary:
    'nv.colormaps() lists every built-in colormap and nv.setColormap(id, name) applies one to a loaded volume. Pick from the full list or let the card cycle through a few.',
  section: 'Colormaps',
  tags: ['colormaps', 'setColormap', 'volumes'],
  docs: ['repo/packages/docs/docs/colormaps.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
