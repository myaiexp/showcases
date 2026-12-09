// ag-charts example: Highlighting Switched Off
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Highlighting Switched Off',
  summary:
    'highlight.enabled turns hover highlighting off for the whole chart, and series[].highlight.enabled overrides it per series. Here the chart default is on but the Target series opts out, so only Actual reacts.',
  section: 'Interactivity',
  tags: ['highlight.enabled', 'series.highlight'],
  docs: [
    `${D}/series-highlighting/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
