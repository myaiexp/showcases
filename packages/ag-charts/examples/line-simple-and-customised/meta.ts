// ag-charts example: Customised Line Series
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Customised Line Series',
  summary:
    'Each line series can be styled on its own. The petrol line is thick with diamond markers, the diesel line is dashed with plain markers, and the hybrid line has bold value labels above each point.',
  section: 'Line',
  tags: ['line', 'stroke', 'strokeWidth', 'lineDash', 'marker', 'label'],
  docs: [
    `${D}/line-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
