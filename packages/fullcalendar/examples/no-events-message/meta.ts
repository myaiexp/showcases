// fullcalendar example: No-Events Message
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'No-Events Message',
  summary:
    'An empty list shows "No events to display". noEventsText changes the words, and noEventsContent replaces the whole screen with your own nodes, which is where you can point to the next busy day.',
  section: 'List View',
  tags: ['noEventsText', 'noEventsContent', 'noEventsClass', 'noEventsInnerClass', 'listDay'],
  docs: [
    'pages/fullcalendar-io/docs/no-events-render-hooks-md.md',
    'pages/fullcalendar-io/docs/locale-text-md.md',
    'pages/fullcalendar-io/docs/list-view-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
