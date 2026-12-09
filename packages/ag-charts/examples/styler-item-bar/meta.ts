// ag-charts example: Item Styler: Bars and Highlight
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Item Styler: Bars and Highlight',
  summary:
    'A bar itemStyler is called for each bar and returns its style. July is red, and lime while highlighted, because the styler reads highlightState.',
  section: 'Data Elements',
  tags: ['itemStyler', 'highlightState', 'fill'],
  docs: [
    `${D}/stylers/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
