// ag-charts example: Customised Area Series
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Customised Area Series',
  summary:
    'Each area series styles its own fill and stroke. Subscriptions has a dashed outline, Services shows markers, and Products shows value labels, all on top of custom fill colours.',
  section: 'Area',
  tags: ['area', 'fill', 'stroke', 'lineDash', 'marker', 'label'],
  docs: [
    `${D}/area-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
