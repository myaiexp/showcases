// ag-charts example: RTL Tooltip with Negative Numbers
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'RTL Tooltip with Negative Numbers',
  summary:
    'Negative values keep their sign on the left in RTL charts. The default tooltip handles this, but a custom renderer returns HTML as is, so it wraps each number in left-to-right embedding marks to keep the minus sign in place.',
  section: 'Layout & Styling',
  tags: ['enableRtl', 'tooltip.renderer', 'U+202A', 'negative numbers'],
  docs: [
    `${D}/rtl/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
