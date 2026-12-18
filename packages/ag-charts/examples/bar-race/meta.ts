// ag-charts example: City Population Race
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'City Population Race',
  summary:
    "A horizontal bar series of made-up cities, re-sorted every tick and redrawn with update(), so the category axis takes the new order. An itemStyler colours each bar by its city rather than its position, and outside-end labels print the value.",
  section: 'Highlights',
  tags: ['bar', "direction: 'horizontal'", 'itemStyler', 'update', 'label.placement', 'category axis'],
  docs: [
    `${D}/bar-series/index.mdoc`,
    `${D}/stylers/index.mdoc`,
    `${D}/series-labels/index.mdoc`,
    `${D}/api-create-update/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
