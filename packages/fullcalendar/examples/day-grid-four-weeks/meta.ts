// fullcalendar example: DayGrid Custom Duration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'DayGrid Custom Duration',
  summary:
    'A custom view with type dayGrid and duration weeks 4 shows a rolling four-week sprint. The buttons map gives it a toolbar label and prev and next step by the full duration.',
  section: 'DayGrid View',
  tags: ['views', 'type', 'duration', 'dayGridFourWeek', 'buttons', 'monthStartFormat'],
  docs: [
    'pages/fullcalendar-io/docs/daygrid-view-md.md',
    'pages/fullcalendar-io/docs/custom-view-with-settings-md.md',
    'pages/fullcalendar-io/docs/duration-md.md',
    'pages/fullcalendar-io/docs/buttons-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
