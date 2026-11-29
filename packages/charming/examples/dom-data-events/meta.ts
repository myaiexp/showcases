// charming example: Data-driven events: (event, node, d, i, array)
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data-driven events: (event, node, d, i, array)',
  summary:
    'On a data-bound element a listener also receives the element\'s datum, its index and the whole data array, so one handler serves every circle. Clicking a colour reports "Item i is colour"; cards click for themselves every second.',
  section: 'DOM',
  tags: ['cm.svg', 'onclick', 'data', 'event listener', 'd', 'i', 'array'],
  docs: ['repo/docs/dom.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
