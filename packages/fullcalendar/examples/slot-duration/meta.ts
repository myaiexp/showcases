// fullcalendar example: Slot Duration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slot Duration',
  summary:
    'slotDuration sets how finely the day is divided, from 15 minutes to two hours. Labels thin out or multiply to match and event edges snap to the slots.',
  section: 'Date Display',
  tags: ['slotDuration', 'slotHeaderInterval', 'timeGridDay', 'snapDuration'],
  docs: [
    'pages/fullcalendar-io/docs/slotDuration-md.md',
    'pages/fullcalendar-io/docs/slotHeaderInterval-md.md',
    'pages/fullcalendar-io/docs/date-display-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
