// fullcalendar example: Date Format Function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Date Format Function',
  summary:
    'Any format option also takes a function. It receives the date broken into parts and returns the string, so a header can read "Mon 7 · day 341" or a title "Q4, week 50".',
  section: 'Date Formatting',
  tags: ['titleFormat', 'dayHeaderFormat', 'eventTimeFormat', 'formatting function', 'VerboseFormattingData'],
  docs: [
    'pages/fullcalendar-io/docs/date-formatting-md.md',
    'pages/fullcalendar-io/docs/titleFormat-md.md',
    'pages/fullcalendar-io/docs/dayHeaderFormat-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
