// ag-charts example: Custom Overlay Text
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Custom Overlay Text',
  summary:
    'Each overlay accepts its own text. Here the loading and no-data messages are rewritten with overlays.loading.text and overlays.noData.text while the chart cycles between loading, empty and filled states.',
  section: 'Layout & Styling',
  tags: ['overlays.noData.text', 'overlays.loading.text', 'overlays.noVisibleSeries.text'],
  docs: [
    `${D}/overlays/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
