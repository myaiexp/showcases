// fullcalendar example: Click an Event for Details
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Click an Event for Details',
  summary:
    "eventClick receives the event, its element, the native click and the view. It does not need the interaction plugin. The handler cancels the url navigation with preventDefault and shows the event's details in a panel instead.",
  section: 'Clicking & Hovering',
  tags: ['eventClick', 'jsEvent', 'preventDefault', 'url', 'el', 'view'],
  docs: ['pages/fullcalendar-io/docs/eventClick-md.md', 'pages/fullcalendar-io/docs/event-clicking-hovering-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
