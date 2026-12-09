// ag-charts example: Marker Shapes
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Marker Shapes',
  summary:
    'Marker shape, size, fill and stroke are set on each series. Line markers live in the marker object, a scatter series has them at series level, and the legend marker follows the shape and colour.',
  section: 'Data Elements',
  tags: ['marker.shape', 'marker.size', 'marker.fill', 'marker.stroke'],
  docs: [
    `${D}/markers/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
