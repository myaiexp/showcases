// ag-charts example: Custom Marker Shape
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Custom Marker Shape',
  summary:
    'A function can be the marker shape. It receives x, y, size and a path to draw on, here two arcs and two lines making a heart.',
  section: 'Data Elements',
  tags: ['marker.shape', 'path'],
  docs: [
    `${D}/markers/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
