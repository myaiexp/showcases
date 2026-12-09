// ag-charts example: Active Change Events
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Active Change Events',
  summary:
    'activeChange fires when the highlighted item or tooltip changes, from the pointer, touch, keyboard or legend. It reports the activeItem, the datum and the source, which is user-interaction or state-change when set from code.',
  section: 'Events',
  tags: ['activeChange', 'activeItem', 'source', 'datum'],
  docs: [
    `${D}/events/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
