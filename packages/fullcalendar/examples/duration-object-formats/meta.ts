// fullcalendar example: Duration Formats
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Duration Formats',
  summary:
    'Durations are accepted as an object (with plural or singular keys) or as an hh:mm or hh:mm:ss string. Four spellings of 20 minutes give the same 20-minute slots.',
  section: 'Date Formatting',
  tags: ['duration', 'slotDuration', 'getOption', 'Duration object', 'hh:mm'],
  docs: [
    'pages/fullcalendar-io/docs/duration-object-md.md',
    'pages/fullcalendar-io/docs/slotDuration-md.md',
    'pages/fullcalendar-io/docs/dynamic-options-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
