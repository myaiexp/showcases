// ag-charts example: Overlaid and Stacked Areas
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Overlaid and Stacked Areas',
  summary:
    'Several area series overlay each other in the order given, with a default fillOpacity of 0.8 so all remain visible. Setting stacked true on each piles them into a cumulative total. A toggle switches between the two.',
  section: 'Area',
  tags: ['area', 'stacked', 'fillOpacity'],
  docs: [
    `${D}/area-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
