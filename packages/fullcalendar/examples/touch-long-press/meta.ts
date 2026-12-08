// fullcalendar example: Touch Long-Press Delays
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Touch Long-Press Delays',
  summary:
    'On a touch screen a drag or a date selection starts only after a press-and-hold. longPressDelay sets both, and eventLongPressDelay and selectLongPressDelay override one each. Mouse users never wait. The bars show the delays in force.',
  section: 'Accessibility',
  tags: ['longPressDelay', 'eventLongPressDelay', 'selectLongPressDelay', 'touch', 'editable', 'selectable'],
  docs: [
    'pages/fullcalendar-io/docs/touch-md.md',
    'pages/fullcalendar-io/docs/longPressDelay-md.md',
    'pages/fullcalendar-io/docs/eventLongPressDelay-md.md',
    'pages/fullcalendar-io/docs/selectLongPressDelay-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
