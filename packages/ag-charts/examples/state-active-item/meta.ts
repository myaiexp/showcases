// ag-charts example: Active State
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Active State',
  summary:
    'The active state names the item that is highlighted and showing its tooltip, by seriesId and itemId. Setting it from code does what hovering does, with no pointer at all. dataIdKey makes each bar\'s itemId its month, and a select or timer steps through them.',
  section: 'Chart API',
  tags: ['getState', 'setState', 'active', 'activeItem', 'itemId', 'dataIdKey'],
  docs: [
    `${D}/api-state/index.mdoc`,
    `${D}/events/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
