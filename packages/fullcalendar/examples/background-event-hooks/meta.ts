// fullcalendar example: Background Event Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Background Event Hooks',
  summary:
    'Background events have their own render hooks, since the general event hooks do not apply to them: backgroundEventClass, backgroundEventTitleClass and backgroundEventContent. A holiday band gets a label this way.',
  section: 'Background Events',
  tags: [
    'backgroundEventClass',
    'backgroundEventInnerClass',
    'backgroundEventTitleClass',
    'backgroundEventContent',
    'backgroundEventDidMount',
  ],
  docs: [
    'pages/fullcalendar-io/docs/background-event-render-hooks-md.md',
    'pages/fullcalendar-io/docs/background-events-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
