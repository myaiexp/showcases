// ag-charts example: Loading Overlay
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Loading Overlay',
  summary:
    'Setting the chart\'s loading option to true shows the loading overlay over the chart, and setting it back to false removes it. The state is flipped here by a timer and a button.',
  section: 'Layout & Styling',
  tags: ['loading', 'overlays.loading'],
  docs: [
    `${D}/overlays/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
