// fullcalendar example: A Failing Event Source
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Failing Event Source',
  summary:
    "When a source errors, eventSourceFailure receives an error with at least a message, and the source's own failure option sees it first. A function source that fails every other time shows a banner and a retry that refetches.",
  section: 'Event Sources',
  tags: ['eventSourceFailure', 'failure', 'failureCallback', 'refetchEvents'],
  docs: [
    'pages/fullcalendar-io/docs/eventSourceFailure-md.md',
    'pages/fullcalendar-io/docs/events-function-md.md',
    'pages/fullcalendar-io/docs/Calendar-refetchEvents-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
