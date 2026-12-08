// fullcalendar example: Popover Close Button and Format
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Popover Close Button and Format',
  summary:
    "popoverFormat sets the popover's date title, popoverCloseContent replaces the close icon, and popoverClass tags its outer element. The popover lives in the page body, outside the calendar, so this example finds it by that class and styles it from code.",
  section: 'Event Popover',
  tags: ['popoverFormat', 'popoverClass', 'popoverCloseClass', 'popoverCloseContent', 'closeHint'],
  docs: [
    'pages/fullcalendar-io/docs/popover-render-hooks-md.md',
    'pages/fullcalendar-io/docs/popoverFormat-md.md',
    'pages/fullcalendar-io/docs/hints-md.md',
    'pages/fullcalendar-io/docs/event-popover-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
