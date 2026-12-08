// fullcalendar example: Slot Min and Max Time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slot Min and Max Time',
  summary:
    'slotMinTime and slotMaxTime trim the day to the hours that matter. slotMaxTime is exclusive, and values past 24:00 let a night shift run into the next morning.',
  section: 'Date Display',
  tags: ['slotMinTime', 'slotMaxTime', 'expandRows', 'timeGridDay'],
  docs: [
    'pages/fullcalendar-io/docs/slotMinTime-md.md',
    'pages/fullcalendar-io/docs/slotMaxTime-md.md',
    'pages/fullcalendar-io/docs/date-display-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
