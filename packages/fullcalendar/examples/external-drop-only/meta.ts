// fullcalendar example: Drop Without Creating an Event
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drop Without Creating an Event',
  summary:
    'When eventData has create set to false the drop fires the drop handler but adds no event. The calendar becomes a date picker for outside items: dropping a task marks it with the date it was dropped on.',
  section: 'External Dragging',
  tags: ['Draggable', 'create', 'drop', 'eventData', 'dateStr'],
  docs: ['pages/fullcalendar-io/docs/external-dragging-md.md', 'pages/fullcalendar-io/docs/drop-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
