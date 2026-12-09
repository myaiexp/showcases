// niivue example: Drawing Colormap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drawing Colormap',
  summary:
    'setDrawColormap swaps the colours of the pen values for a colormap with its own labels, so value 1 can be \'lesion\' and value 2 \'edema\'.',
  section: 'Drawing',
  tags: ['setDrawColormap', 'setPenValue', 'drawEllipseMask', 'labels'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/colortables.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
