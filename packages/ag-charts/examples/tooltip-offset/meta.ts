// ag-charts example: Tooltip Offset
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Tooltip Offset',
  summary:
    'The directional offset pushes the tooltip away from the point in the placement direction, while xOffset and yOffset shift it horizontally and vertically. Sliders change them in the full view; the card sweeps the offset.',
  section: 'Interactivity',
  tags: ['tooltip.position.offset', 'xOffset', 'yOffset', 'placement'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
