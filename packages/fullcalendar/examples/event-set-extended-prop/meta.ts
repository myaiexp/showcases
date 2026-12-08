// fullcalendar example: Update Custom Data with setExtendedProp
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Update Custom Data with setExtendedProp',
  summary:
    'Event::setExtendedProp changes one key of extendedProps, and eventContent re-runs because the event data changed. A seat counter on a workshop ticks down as people sign up.',
  section: 'Event Model',
  tags: ['setExtendedProp', 'extendedProps', 'eventContent'],
  docs: [
    'pages/fullcalendar-io/docs/Event-setExtendedProp-md.md',
    'pages/fullcalendar-io/docs/event-object-md.md',
    'pages/fullcalendar-io/docs/event-render-hooks-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
