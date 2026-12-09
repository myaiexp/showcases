// ag-charts example: Axis Crossing Point
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Crossing Point',
  summary:
    'crossAt moves an axis from the chart edge to a value on the perpendicular axis, here the origin of a scatter plot. Toggles place the title and labels at the crossing or at the edge.',
  section: 'Axes',
  tags: ['crossAt', 'titlePlacement', 'labelPlacement'],
  docs: [
    `${D}/axes-position/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
