// ag-charts example: Bring Highlighted Series to Front
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Bring Highlighted Series to Front',
  summary:
    'Overlapping area series swap places when hovered, because the highlighted series is drawn on top by default. Setting series highlight.bringToFront to false keeps the declared drawing order.',
  section: 'Interactivity',
  tags: ['series.highlight.bringToFront', 'area'],
  docs: [
    `${D}/series-highlighting/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
