// ag-charts example: Alternating Band Shading
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Alternating Band Shading',
  summary:
    'Giving every other gridLine.style entry a fill and fillOpacity shades alternate bands between grid lines. The empty object leaves a band unshaded.',
  section: 'Axes',
  tags: ['gridLine.style', 'fill', 'fillOpacity'],
  docs: [
    `${D}/axes-grid-lines/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
