// charming example: DOM event listeners: (event, node)
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'DOM event listeners: (event, node)',
  summary:
    'A key starting with "on" in an attribute object is an event listener, and it is called with the event and the node it is on. A single span reacts to mouseover, mousedown, mouseup and mouseout by restyling itself through the node argument; cards play the four events on their own.',
  section: 'DOM',
  tags: ['cm.html', 'onclick', 'onmouseover', 'event listener', 'node'],
  docs: ['repo/docs/dom.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
