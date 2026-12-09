// ag-charts example: Series Focus Order
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Series Focus Order',
  summary:
    'Keyboard focus visits series in declared order. Giving the line series focusIndex 0 makes it the first series focused even though the bar series is declared before it.',
  section: 'Interactivity',
  tags: ['focusIndex', 'keyboard', 'accessibility'],
  docs: [
    `${D}/accessibility/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
