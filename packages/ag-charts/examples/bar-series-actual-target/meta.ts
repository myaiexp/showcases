// ag-charts example: Actual vs Target Overlay
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Actual vs Target Overlay',
  summary:
    'grouped false makes each series span the whole category width instead of sharing it. The target series is wide and translucent behind, and the actual series is drawn in front with a widthRatio of 0.5.',
  section: 'Bar',
  tags: ['bar', 'grouped', 'widthRatio', 'fillOpacity'],
  docs: [
    `${D}/bar-series/index.mdoc`,
    `${D}/bars/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
