// niivue example: Custom Layout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Layout',
  summary:
    'setCustomLayout places each tile yourself as [left, top, width, height] fractions of the canvas. Tiles may not overlap; clearCustomLayout goes back to the standard views.',
  section: 'Layouts',
  tags: ['setCustomLayout', 'clearCustomLayout', 'SLICE_TYPE'],
  docs: ['repo/packages/docs/docs/layouts.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
