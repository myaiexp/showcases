// fullcalendar example: Remove Events with remove
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Remove Events with remove',
  summary:
    'Event::remove takes a live event off the calendar and fires eventRemove, whose revert function puts it back. A cancelled meeting disappears and an undo button restores it.',
  section: 'Event Model',
  tags: ['remove', 'eventRemove', 'revert'],
  docs: ['pages/fullcalendar-io/docs/Event-remove-md.md', 'pages/fullcalendar-io/docs/eventRemove-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
