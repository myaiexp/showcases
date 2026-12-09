// ag-charts example: Series Node Click Events
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Series Node Click Events',
  summary:
    'seriesNodeClick fires when a bar or marker is clicked. A listener on one series hears only its own nodes, while a listener on the chart hears every series. The event gives seriesId, itemId and the datum with the keys used.',
  section: 'Events',
  tags: ['seriesNodeClick', 'seriesNodeDoubleClick', 'listeners', 'itemId', 'datum'],
  docs: [
    `${D}/events/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
