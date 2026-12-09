// niivue example: Grow Cut From Seeds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grow Cut From Seeds',
  summary:
    'Paint a few seed strokes with different pen values, then drawGrowCut spreads each value outward over similar voxels until the whole image is labelled.',
  section: 'Drawing',
  tags: ['drawGrowCut', 'setPenValue', 'drawPenLine'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
