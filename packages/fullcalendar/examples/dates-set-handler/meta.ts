// fullcalendar example: datesSet Handler
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'datesSet Handler',
  summary:
    'datesSet fires after the visible range changes, with its start, exclusive end and the view. It is the hook for loading data or updating a title elsewhere on the page.',
  section: 'Date Display',
  tags: ['datesSet', 'view', 'startStr', 'endStr', 'timeZone'],
  docs: [
    'pages/fullcalendar-io/docs/datesSet-md.md',
    'pages/fullcalendar-io/docs/date-display-md.md',
    'pages/fullcalendar-io/docs/view-object-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
