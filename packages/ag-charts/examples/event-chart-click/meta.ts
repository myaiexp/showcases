// ag-charts example: Chart Click Events
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Chart Click Events',
  summary:
    'The chart-level click and doubleClick listeners fire on any empty part of the chart. The event carries coordinates keyed by axis, with the axis direction, the value at the click and its index in the domain, which the log prints.',
  section: 'Events',
  tags: ['listeners.click', 'listeners.doubleClick', 'coordinates'],
  docs: [
    `${D}/events/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
